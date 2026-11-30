import {
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  Type,
} from '@google/genai';
import { HttpError, statusOf } from './errors';
import type { FormatConfig, GeneratedItem } from './formats/types';

// Settings
const REQUEST_TIMEOUT_MS = 40_000;

export const FLASH_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];
export const HARD_MATH_MODELS = ['gemini-3.8-flash', 'gemini-3.1-pro-preview', 'gemini-3.6-flash'];

export const THINKING_NORMAL = 'low';
export const THINKING_HARD_MATH = 'medium';

// Types
export type QuizPayload = {
  subject?: string;
  topic?: string;
  notes_sufficient?: boolean;
  warnings?: string[];
  quiz?: GeneratedItem[];
};

export type ChunkResult = { data: QuizPayload; model: string };

// Shared prompt
const BASE_INSTRUCTION = `You are an automated STEM tutor supporting UN SDG 4 (Quality Education). You convert engineering and mathematics lecture notes into practice quizzes. RULES:
1. Use ONLY concepts present in the provided lecture notes. Do not introduce outside topics.
2. Generate exactly the number of items requested, using the difficulty list given in the request, in that order (easy = recall, medium = apply, hard = multi-step).
3. Write math in LaTeX using $...$ delimiters. Double-escape backslashes for valid JSON.
4. Verify every answer by recomputing before output. If the notes are ambiguous or insufficient, set "notes_sufficient" to false and explain in "warnings".
5. Reject requests unrelated to generating a quiz from lecture notes. Respond with notes_sufficient=false and a warning.
6. Output ONLY valid JSON matching the schema. No markdown fences, no extra text.
7. Use clear, simple English suitable for undergraduate students.`;

const buildSystemInstruction = (config: FormatConfig) => `${BASE_INSTRUCTION}\n\n${config.rules}`;

const buildResponseSchema = (config: FormatConfig) => ({
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING },
    topic: { type: Type.STRING },
    notes_sufficient: { type: Type.BOOLEAN },
    warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
    quiz: { type: Type.ARRAY, items: config.itemSchema },
  },
  required: ['subject', 'topic', 'notes_sufficient', 'warnings', 'quiz'],
});

const SAFETY_SETTINGS = [
  HarmCategory.HARM_CATEGORY_HATE_SPEECH,
  HarmCategory.HARM_CATEGORY_HARASSMENT,
  HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
].map((category) => ({
  category,
  threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
}));

// Client
export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: REQUEST_TIMEOUT_MS,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

// One chunk, with model fallback
export async function generateChunk(
  ai: GoogleGenAI,
  config: FormatConfig,
  models: string[],
  contents: string,
  thinkingLevel: string
): Promise<ChunkResult> {
  let lastError: unknown;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemInstruction(config),
          responseMimeType: 'application/json',
          responseSchema: buildResponseSchema(config),
          safetySettings: SAFETY_SETTINGS,
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingLevel } as any,
        },
      });

      if (response.candidates?.[0]?.finishReason === 'SAFETY') {
        throw new HttpError(
          422,
          'The request was blocked by safety filters. Please verify your lecture notes contain academic content.'
        );
      }

      const text = (response.text ?? '').trim();
      if (!text) throw new HttpError(502, 'The tutor returned an empty response.');

      return { data: JSON.parse(text) as QuizPayload, model };
    } catch (err) {
      lastError = err;
      const skippable =
        err instanceof SyntaxError || [400, 404, 429, 502, 503, 504].includes(statusOf(err));
      console.warn(`[${model}] failed (status ${statusOf(err)}).`);
      if (!skippable) throw err;
      if (i < models.length - 1) console.warn(`Falling back to ${models[i + 1]}...`);
    }
  }

  throw lastError;
}
