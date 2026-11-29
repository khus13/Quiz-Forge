import { Type } from '@google/genai';
import { isNonEmptyString, normalizeText, type FormatConfig } from './types';

export const flashcard: FormatConfig = {
  label: 'Flash Cards',
  perRequest: 8,

  rules: `FORMAT: FLASH CARDS
- "front" is a short prompt: a term to define, a formula to recall, a "what is" or "when do you use" question, or a quick computation from the notes.
- "back" is the answer: concise, at most 2 sentences or one formula with a short note.
- Each card tests one idea. Do not repeat the same idea on two cards.
- Easy cards recall definitions or formulas; medium cards ask when or how to apply them; hard cards ask for a short multi-step result.`,

  itemSchema: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.INTEGER },
      difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
      concept_tested: { type: Type.STRING },
      front: { type: Type.STRING },
      back: { type: Type.STRING },
    },
    required: ['id', 'difficulty', 'concept_tested', 'front', 'back'],
  },

  dedupeKey: (item) => normalizeText(item.front),

  validate: (item) => isNonEmptyString(item.front) && isNonEmptyString(item.back),
};
