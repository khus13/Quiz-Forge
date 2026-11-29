import { fillBlank } from './fillBlank';
import { flashcard } from './flashcard';
import { mcq } from './mcq';
import { trueFalse } from './trueFalse';
import type { FormatConfig, QuizFormat } from './types';

// Registry
export const FORMATS: Partial<Record<QuizFormat, FormatConfig>> = {
  mcq,
  true_false: trueFalse,
  fill_blank: fillBlank,
  flashcard,
};

export const isAvailableFormat = (value: unknown): value is QuizFormat =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(FORMATS, value);

export type { FormatConfig, QuizFormat } from './types';
