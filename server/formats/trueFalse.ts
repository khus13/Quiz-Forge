import { Type } from '@google/genai';
import { isNonEmptyString, normalizeText, type FormatConfig } from './types';

export const trueFalse: FormatConfig = {
  label: 'True or False',
  perRequest: 6,

  rules: `FORMAT: TRUE OR FALSE
- Each item is one self-contained "statement" that is clearly either true or false based on the notes. No opinions and no "it depends" statements.
- Make roughly half of the statements false (at least 40% of the items in your response).
- Base false statements on common student mistakes (wrong sign, swapped terms, wrong formula, wrong condition), not on obviously absurd claims.
- Avoid trick wording such as double negatives. Use words like "always" or "never" only when the notes support them.
- "answer" is true if the statement is true, false if it is false.
- "explanation" is 1 to 2 sentences saying why. For a false statement, give the correct version.`,

  itemSchema: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.INTEGER },
      difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
      concept_tested: { type: Type.STRING },
      statement: { type: Type.STRING },
      answer: { type: Type.BOOLEAN },
      explanation: { type: Type.STRING },
    },
    required: ['id', 'difficulty', 'concept_tested', 'statement', 'answer', 'explanation'],
  },

  dedupeKey: (item) => normalizeText(item.statement),

  validate: (item) =>
    isNonEmptyString(item.statement) &&
    typeof item.answer === 'boolean' &&
    isNonEmptyString(item.explanation),
};
