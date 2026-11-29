import type { Answer, QuizFormat, QuizItem } from '../types/quiz';

// Formats shown in the UI
export const FORMAT_LABELS: Record<QuizFormat, string> = {
  mcq: 'Multiple choice',
  true_false: 'True or False',
  fill_blank: 'Fill in the Blanks',
  flashcard: 'Flash Cards',
};

export const AVAILABLE_FORMATS: QuizFormat[] = ['mcq', 'true_false', 'fill_blank', 'flashcard'];

// Fill in the blank matching
export const normalizeAnswer = (value: string) =>
  value
    .toLowerCase()
    .replace(/\$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.,;:!?]+$/, '')
    .trim();

function toNumber(value: string): number | null {
  const clean = value.replace(/,/g, '');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(clean)) return null;
  return Number(clean);
}

function matchesBlank(given: string, accepted: string[], tolerance = 0): boolean {
  const g = normalizeAnswer(given);
  const gNum = toNumber(g);
  return accepted.some((acc) => {
    const a = normalizeAnswer(acc);
    if (a === g) return true;
    const aNum = toNumber(a);
    return gNum !== null && aNum !== null && Math.abs(gNum - aNum) <= tolerance + 1e-9;
  });
}

// Grading
export const isGraded = (item: QuizItem) => item.format !== 'flashcard';

export function isCorrect(item: QuizItem, answer: Answer | undefined): boolean {
  if (answer === undefined) return false;
  switch (item.format) {
    case 'mcq':
      return answer === item.correct_answer;
    case 'true_false':
      return answer === item.answer;
    case 'fill_blank':
      return typeof answer === 'string' && matchesBlank(answer, item.accepted_answers, item.numeric_tolerance);
    default:
      return false;
  }
}

export function scoreItems(items: QuizItem[], answers: Record<number, Answer>) {
  const graded = items.filter(isGraded);
  return {
    score: graded.filter((item) => isCorrect(item, answers[item.id])).length,
    total: graded.length,
  };
}

// Flash cards are not graded; progress counts cards marked known
export function progressOf(items: QuizItem[], answers: Record<number, Answer>) {
  if (items.length > 0 && items.every((item) => item.format === 'flashcard')) {
    return {
      score: items.filter((item) => answers[item.id] === 'known').length,
      total: items.length,
    };
  }
  return scoreItems(items, answers);
}

export const countAnswered = (items: QuizItem[], answers: Record<number, Answer>) =>
  items.filter((item) => answers[item.id] !== undefined).length;

// Older saved quizzes have no format on their items
export function normalizeItems(items: unknown[], fallback: QuizFormat = 'mcq'): QuizItem[] {
  return items.map((item) => {
    const obj = item as Partial<QuizItem>;
    return (obj.format ? obj : { ...obj, format: fallback }) as QuizItem;
  });
}
