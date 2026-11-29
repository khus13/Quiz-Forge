import { Type } from '@google/genai';
import { isNonEmptyString, normalizeText, type FormatConfig, type GeneratedItem } from './types';

const BLANK = '___';

export const fillBlank: FormatConfig = {
  label: 'Fill in the Blanks',
  perRequest: 5,

  rules: `FORMAT: FILL IN THE BLANKS
- Each "sentence" contains exactly ONE blank written as three underscores: ___
- The blank replaces a key term, a short phrase (1 to 4 words), or a single numeric value from the notes. Never put the blank inside a $...$ math expression.
- The sentence must give enough context that only one answer fits.
- "accepted_answers" lists 2 to 4 correct forms of the answer as plain text (no LaTeX, no $): include common synonyms, abbreviations, and singular/plural forms where they make sense. Put the most standard form first.
- For a numeric answer, write the number in plain digits (e.g. 0.5, -12, 3.14) and set "numeric_tolerance" to the allowed absolute rounding error (e.g. 0.01). Leave "numeric_tolerance" out for non-numeric answers.
- Do not make answers that require typing an algebraic expression.
- "explanation" is 1 to 2 sentences explaining the answer.`,

  itemSchema: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.INTEGER },
      difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
      concept_tested: { type: Type.STRING },
      sentence: { type: Type.STRING },
      accepted_answers: { type: Type.ARRAY, items: { type: Type.STRING } },
      numeric_tolerance: { type: Type.NUMBER },
      explanation: { type: Type.STRING },
    },
    required: ['id', 'difficulty', 'concept_tested', 'sentence', 'accepted_answers', 'explanation'],
  },

  normalize: (item): GeneratedItem => ({
    ...item,
    sentence: typeof item.sentence === 'string' ? item.sentence.replace(/_{3,}/g, BLANK) : item.sentence,
    accepted_answers: Array.isArray(item.accepted_answers)
      ? item.accepted_answers.filter(isNonEmptyString).map((a) => a.trim())
      : item.accepted_answers,
  }),

  dedupeKey: (item) => normalizeText(item.sentence),

  validate: (item) =>
    isNonEmptyString(item.sentence) &&
    item.sentence.split(BLANK).length === 2 &&
    Array.isArray(item.accepted_answers) &&
    item.accepted_answers.length > 0 &&
    (item.numeric_tolerance === undefined || typeof item.numeric_tolerance === 'number') &&
    isNonEmptyString(item.explanation),
};
