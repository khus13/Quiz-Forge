import type { Answer, QuizFormat, QuizItem } from '../types/quiz';

// Formats shown in the UI
export const FORMAT_LABELS: Record<QuizFormat, string> = {
  mcq: 'Multiple choice',
  true_false: 'True or False',
  fill_blank: 'Fill in the Blanks',
  flashcard: 'Flash Cards',
};

export const AVAILABLE_FORMATS: QuizFormat[] = ['mcq', 'true_false'];

// Grading
export const isGraded = (item: QuizItem) => item.format !== 'flashcard';

export function isCorrect(item: QuizItem, answer: Answer | undefined): boolean {
  if (answer === undefined) return false;
  switch (item.format) {
    case 'mcq':
      return answer === item.correct_answer;
    case 'true_false':
      return answer === item.answer;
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

export const countAnswered = (items: QuizItem[], answers: Record<number, Answer>) =>
  items.filter((item) => answers[item.id] !== undefined).length;

// Older saved quizzes have no format on their items
export function normalizeItems(items: unknown[], fallback: QuizFormat = 'mcq'): QuizItem[] {
  return items.map((item) => {
    const obj = item as Partial<QuizItem>;
    return (obj.format ? obj : { ...obj, format: fallback }) as QuizItem;
  });
}
