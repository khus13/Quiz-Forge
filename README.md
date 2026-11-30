# QuizForge: AI-Powered STEM Tutor

QuizForge turns pasted engineering and mathematics lecture notes into practice quizzes with step-by-step worked solutions, rendered with LaTeX (KaTeX). It is a mobile-first progressive web app (PWA) supporting **UN SDG 4 (Quality Education)**.

---

## 1. Key features

| Feature | Details |
|---|---|
| Notes-grounded questions | Questions use only concepts found in the pasted notes |
| Four study formats | Multiple Choice, True or False, Fill in the Blanks, Flash Cards |
| Worked solutions | 3 to 5 concise steps per question (`action -> result`) plus a "common mistake" callout |
| LaTeX math | Equations written as `$...$` render through KaTeX |
| Quiz controls | 3, 5, 8, or 10 questions; Balanced, Easy-heavy, or Hard-heavy difficulty mix |
| Hard math mode | Uses a stronger model with more reasoning for multi-step derivations |
| Input options | Paste notes (max 12,000 characters) or upload a `.txt` file (max 10 MB) |
| Sample notes | One-click samples: Calculus (Integration by Parts), Circuits (KVL & KCL), Discrete Math (Modular Arithmetic) |
| Sufficiency check | Warns when the notes are too thin to build a reliable quiz |
| Subject folders | Organize saved quizzes by subject, stored in the browser |
| Optional login | Firebase Auth (Email/Password and Google); guest mode stays available |
| Daily limits | Server checks the Firebase token and applies daily generation limits (`server/auth.ts`) |
| PWA | Installable, offline app shell, light/dark theme |
| Secure API key | The Gemini key stays on the server and is never sent to the browser |

---

## 2. AI models used

All generation runs server-side through the Google Gemini API (`@google/genai`). The server tries models in order and moves to the next one immediately if a model is busy, unavailable, or times out.

| Mode | Fallback chain (first to last) | Thinking level |
|---|---|---|
| Normal | `gemini-3.6-flash` -> `gemini-3.5-flash` -> `gemini-3.1-flash-lite` | Low |
| Hard math | `gemini-3.1-pro-preview` -> `gemini-3.8-flash` -> `gemini-3.6-flash` | Medium |

Fallback triggers: 503 (high demand), 404 (model unavailable), 504 `DEADLINE_EXCEEDED`, or the 40-second per-attempt timeout.

### How generation works

1. The browser sends subject, topic, notes, format, question count, mix, and Hard math mode to the server.
2. The server splits the quiz into batches of up to 4 questions and generates them **in parallel**.
3. Each format has its own response schema and prompt rules (`server/formats/`).
4. Results are validated, deduplicated, and merged into one quiz (`server/merge.ts`).
5. If one batch fails, the rest are still returned with a warning.

The terminal prints a timing line after each quiz, for example:
`Generated 10/10 questions in 7.2s (gemini-3.6-flash, 3 parallel requests).`

---

## 3. Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite 8, TypeScript 7, Tailwind CSS 4 (`@tailwindcss/vite`) |
| UI libraries | `lucide-react` (icons), `motion` (animation), `katex` (math) |
| Fonts | Plus Jakarta Sans, IBM Plex Mono |
| Backend | Node.js 20.11+, Express 4, `tsx` |
| AI | `@google/genai` (Gemini) |
| Auth | Firebase client SDK (`firebase`) and Admin SDK (`firebase-admin`) |
| PWA | `vite-plugin-pwa` (Workbox) |
| Other | `dotenv`, `pdfjs-dist` |

---

## 4. Recent changes

### Added
- **True or False**, **Fill in the Blanks**, and **Flash Cards** quiz formats, alongside Multiple Choice.
- **Subject folders** to save, reopen, and retake quizzes, stored in the browser.
- **Optional Firebase login, signup, and logout.** Guest use remains available; the login button is hidden when Firebase values are not set.
- **Daily usage limits** tied to the Firebase token check.

### Changed
- Quiz generation refactored to support multiple formats (one schema and rule file per format).
- Generation moved to newer Gemini models with a fallback chain (section 2).
- Questions generated in parallel batches with low thinking for speed.

### Fixed

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | `ERR_ADDRESS_INVALID` in Chrome | App opened at `0.0.0.0:3000`, a bind address | Open `localhost:3000`; startup log prints the `localhost` link |
| 2 | "GEMINI_API_KEY is not configured" | Server did not load `.env` | Added `import 'dotenv/config'`; error messages now point to `.env` |
| 3 | 404 on `gemini-2.5-pro` / `gemini-2.5-flash` | Models retired for new API users | Switched to current models with fallback |
| 4 | `model is not defined` | Edit removed the `model` declaration | Model selection handled inside the generation function |
| 5 | 503 "high demand" | Newest model overloaded | Automatic fallback, no waiting between attempts |
| 6 | Request spinning for 30+ minutes | No timeout on the Gemini call | 40-second limit per attempt, then fallback |
| 7 | 504 `DEADLINE_EXCEEDED` | One large request; Gemini 3 thinks at high effort by default | Low thinking, parallel batches of 4, shorter solutions, 504 triggers fallback |
| 8 | Blank page on production routes | Express 5 catch-all syntax on Express 4 | Changed to `app.get('*', ...)` |
| 9 | `npm start` not in production mode; `clean` failed on Windows | No `NODE_ENV`; `rm -rf` missing in PowerShell | `start` uses `cross-env` + `tsx`; `clean` removed |
| 10 | Stale setup slowing the project | AI Studio leftovers, unused `autoprefixer`/`esbuild`, duplicate `bun.lock`, dev service worker caching | Removed; dev service worker off |
| 11 | `dev-dist/` staged in Git; push rejected | Generated PWA folder not ignored; remote ahead | Added to `.gitignore`; use `git pull --rebase` before `git push` |
| 12 | `EADDRINUSE` on port 3000 | Previous server instance still running | Stop the old process or run on another port (see section 5) |

### Known issues
- The **Hard math mode** toggle label in the UI may still say "Gemini 2.5". It is only text; the server uses the models in section 2.
- Questions appear only after the whole quiz is ready. Showing them as each batch finishes needs a change in `src/App.tsx`.
- Folders live in the browser, so they do not follow the account across devices.

---

## 5. How to run

### Requirements
- Node.js 20.11 or newer
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### Setup
```bash
git clone https://github.com/khus13/Quiz-Forge.git
cd Quiz-Forge
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```

Set your key in `.env`:
```env
GEMINI_API_KEY="your_api_key_here"
```

### Optional: enable login
1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Go to **Authentication > Sign-in method** and enable **Email/Password** and **Google**.
3. Go to **Project settings > General > Your apps**, add a Web app, and copy `apiKey`, `authDomain`, `projectId`, and `appId` into the `VITE_FIREBASE_*` values in `.env`.
4. Set `FIREBASE_PROJECT_ID` to the same project ID.

### Start
```bash
npm run dev
```
Open **http://localhost:3000**. Do not open `http://0.0.0.0:3000` (Chrome shows `ERR_ADDRESS_INVALID`).

### Production
```bash
npm run build     # builds into dist/
npm start         # serves dist/ with Express
```
The install button and offline mode work only in the production build (the service worker is off in dev).

### Port already in use (PowerShell)
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```
Or run on another port: `$env:PORT=3001; npm start`

### Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Express + Vite dev server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm start` | Production server |
| `npm run preview` | Preview the Vite build |
| `npm run lint` | TypeScript type-check (`tsc --noEmit`) |

No public deployment URL is configured. QuizForge runs locally.

---

## 6. Project layout
```
server/
  index.ts             Express setup and routes
  gemini.ts            Gemini client, shared prompt, model fallback
  plan.ts              Difficulty plan, chunking, prompt
  merge.ts             Validate, dedupe and merge chunk results
  auth.ts              Firebase token check and daily limits
  formats/             One file per quiz format (schema + rules)
vite.config.ts         Vite, Tailwind, PWA setup
src/
  App.tsx              Main screen
  main.tsx             Entry point
  components/          QuizCard, ScoreSummary, MathText, OfflineIndicator, PWAInstallButton
  data/samples.ts      Sample lecture notes
  hooks/               useOnlineStatus, usePWAInstall
  types/               Shared types
```

### Files excluded from Git
`.env` (and other `.env*` files except `.env.example`), `node_modules/`, `dist/`, `dev-dist/`, logs.

---

## 7. Remaining work

| Item | Notes |
|---|---|
| Account-synced folders | Move folders from browser storage to a database tied to the account |
| Email verification and password reset | Confirm whether these are wired up in the Firebase flow |
| Streaming results | Show questions as each batch finishes |
| UI label fix | Update the "Gemini 2.5" text on the Hard math toggle |

---

## 8. Security notes
- Keep `.env` out of Git. Only `.env.example` should be committed.
- If an API key is ever shown in a screenshot, chat, or commit, revoke it in Google AI Studio and create a new one.
- The Gemini key is read only in `server/gemini.ts` through `process.env.GEMINI_API_KEY`.
- Firebase tokens are verified on the server; API calls are never cached by the service worker.
