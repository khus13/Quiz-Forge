import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { dailyLimit, optionalAuth } from './auth';
import { HttpError, statusOf } from './errors';
import { FORMATS, isAvailableFormat } from './formats';
import {
  FLASH_MODELS,
  HARD_MATH_MODELS,
  THINKING_HARD_MATH,
  THINKING_NORMAL,
  generateChunk,
  getGeminiClient,
  type ChunkResult,
} from './gemini';
import { mergeResults } from './merge';
import { buildPrompt, planDifficulties, splitIntoChunks, type Mix } from './plan';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Settings
const MAX_NOTES_LENGTH = 12000;
const PORT = Number(process.env.PORT) || 3000;

// Generate handler
async function handleGenerate(req: Request, res: Response) {
  const startedAt = Date.now();

  try {
    const body = req.body ?? {};
    const format = body.format === undefined ? 'mcq' : body.format;
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes : '';
    const trimmedNotes = notes.trim();
    const rawCount = Number(body.count);
    const count = Number.isInteger(rawCount) && rawCount >= 1 && rawCount <= 15 ? rawCount : 5;
    const mix: Mix = body.mix === 'Easy-heavy' || body.mix === 'Hard-heavy' ? body.mix : 'Balanced';
    const hardMathMode = Boolean(body.hardMathMode);

    if (!isAvailableFormat(format)) {
      return res.status(400).json({ error: 'This quiz format is not available yet.' });
    }
    const config = FORMATS[format]!;

    if (!trimmedNotes) {
      return res.status(400).json({
        error: 'Please paste or upload your lecture notes before generating a quiz.',
      });
    }

    if (notes.length > MAX_NOTES_LENGTH) {
      return res.status(400).json({
        error: `Lecture notes exceed the ${MAX_NOTES_LENGTH.toLocaleString()} character limit (${notes.length.toLocaleString()} characters provided). Please shorten the notes and try again.`,
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Please add your API key to the .env file and restart the server.',
      });
    }

    const safeSubject = subject || 'Engineering & Mathematics';
    const safeTopic = topic || 'Lecture Notes Review';
    const models = hardMathMode ? HARD_MATH_MODELS : FLASH_MODELS;
    const thinkingLevel = hardMathMode ? THINKING_HARD_MATH : THINKING_NORMAL;

    // Parallel chunks
    const chunks = splitIntoChunks(planDifficulties(count, mix), config.perRequest);
    const settled = await Promise.allSettled(
      chunks.map((difficulties, idx) =>
        generateChunk(
          ai,
          config,
          models,
          buildPrompt({
            formatLabel: config.label,
            subject: safeSubject,
            topic: safeTopic,
            notes: trimmedNotes,
            difficulties,
            part: idx + 1,
            parts: chunks.length,
          }),
          thinkingLevel
        )
      )
    );

    const results = settled
      .filter((s): s is PromiseFulfilledResult<ChunkResult> => s.status === 'fulfilled')
      .map((s) => s.value);

    if (results.length === 0) {
      const firstFailure = settled.find((s) => s.status === 'rejected') as PromiseRejectedResult;
      throw firstFailure.reason;
    }

    const merged = mergeResults({
      format,
      config,
      results,
      count,
      subject: safeSubject,
      topic: safeTopic,
      failedChunks: settled.length - results.length,
    });

    if (merged.quiz.length === 0 && merged.notes_sufficient) {
      return res.status(502).json({ error: 'The tutor returned an empty response. Please try again.' });
    }

    const usedModels = Array.from(new Set(results.map((r) => r.model))).join(' + ');
    console.log(
      `Generated ${merged.quiz.length}/${count} ${format} items in ${((Date.now() - startedAt) / 1000).toFixed(1)}s (${usedModels}, ${chunks.length} parallel request${chunks.length > 1 ? 's' : ''}).`
    );

    return res.json({ ...merged, model: usedModels });
  } catch (err: unknown) {
    const status = statusOf(err);

    if (status === 401 || status === 403) {
      return res.status(status).json({
        error: 'Gemini API authentication failed. Please check your GEMINI_API_KEY in the .env file.',
      });
    }
    if (status === 429) {
      return res.status(429).json({
        error: 'Rate limit reached. Please wait a few seconds and try again, or switch off Hard math mode.',
      });
    }
    if (status === 503 || status === 504) {
      return res.status(503).json({ error: 'Gemini is busy right now. Please try again in a few seconds.' });
    }

    console.error('Error generating quiz:', err);
    const message =
      err instanceof HttpError ? err.message : 'Unable to generate quiz right now. Please try again.';
    return res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
}

// Server
async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Routes
  app.post('/api/generate', optionalAuth, dailyLimit, handleGenerate);
  app.post('/api/generate-quiz', optionalAuth, dailyLimit, handleGenerate);

  // Frontend
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '..', 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuizForge server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
