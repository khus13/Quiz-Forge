# Recent changes and website access

## Recent changes

- Added **True or False**, **Fill in the Blanks**, and **Flash Cards** quiz formats.
- Refactored quiz generation to support multiple formats.
- Added subject folders for organizing quizzes in the browser.
- Added optional Firebase login, signup, and logout; guest use remains available.
- Updated quiz generation to use newer Gemini models with fallbacks.

## Access the website

No public deployment URL is configured in this repository. To run QuizForge locally, use Node.js 20.11 or newer:

1. Install dependencies: `npm install`
2. Copy the example environment file: `copy .env.example .env` (PowerShell).
3. Add your Gemini API key to `.env` as `GEMINI_API_KEY="your_api_key_here"` to enable quiz generation.
4. Start the app: `npm run dev`
5. Open **http://localhost:3000** in your browser. Do not use `http://0.0.0.0:3000`.

For production mode, run `npm run build` and then `npm start`; the site is served at **http://localhost:3000** by default.
