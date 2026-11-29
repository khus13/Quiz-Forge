export type QuizFormat = 'mcq' | 'true_false' | 'fill_blank' | 'flashcard';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GeneratedItem = { id: number; [key: string]: unknown };

export interface FormatConfig {
  label: string;
  itemSchema: object;
  rules: string;
  perRequest: number;
  normalize?: (item: GeneratedItem) => GeneratedItem;
  dedupeKey: (item: GeneratedItem) => string;
  validate: (item: GeneratedItem) => boolean;
}

export const normalizeText = (value: unknown) =>
  String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;
