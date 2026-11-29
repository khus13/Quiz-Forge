import { Type } from '@google/genai';
import { isNonEmptyString, normalizeText, type FormatConfig } from './types';

const LABELS = ['A', 'B', 'C', 'D'];

export const mcq: FormatConfig = {
  label: 'Multiple choice',
  perRequest: 4,

  rules: `FORMAT: MULTIPLE CHOICE
- Every question has exactly four options labeled A to D and exactly one correct answer.
- Distractors must reflect common student mistakes (sign errors, wrong formula, unit mix-ups), not random values.
- "solution_steps" has 3 to 5 steps, one short line each showing the operation and the result.
- Keep "common_mistake" to one sentence.`,

  itemSchema: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.INTEGER },
      difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
      concept_tested: { type: Type.STRING },
      question: { type: Type.STRING },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING, enum: LABELS },
            text: { type: Type.STRING },
          },
          required: ['label', 'text'],
        },
      },
      correct_answer: { type: Type.STRING, enum: LABELS },
      solution_steps: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            step: { type: Type.INTEGER },
            action: { type: Type.STRING },
            result: { type: Type.STRING },
          },
          required: ['step', 'action', 'result'],
        },
      },
      common_mistake: { type: Type.STRING },
    },
    required: [
      'id',
      'difficulty',
      'concept_tested',
      'question',
      'options',
      'correct_answer',
      'solution_steps',
      'common_mistake',
    ],
  },

  dedupeKey: (item) => normalizeText(item.question),

  validate: (item) => {
    const options = item.options as Array<{ label?: unknown; text?: unknown }> | undefined;
    return (
      isNonEmptyString(item.question) &&
      Array.isArray(options) &&
      options.length === 4 &&
      options.every((o) => LABELS.includes(String(o.label)) && isNonEmptyString(o.text)) &&
      LABELS.includes(String(item.correct_answer)) &&
      Array.isArray(item.solution_steps)
    );
  },
};
