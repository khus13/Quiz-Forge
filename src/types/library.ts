import type { QuizQuestion } from './quiz';

export type QuizFormat = 'mcq' | 'true_false' | 'fill_blank' | 'flashcard';

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
}

export interface SavedQuiz {
  id: string;
  folderId: string | null;
  format: QuizFormat;
  subject: string;
  topic: string;
  items: QuizQuestion[];
  notesPreview: string;
  createdAt: number;
}

export interface Attempt {
  id: string;
  quizId: string;
  score: number;
  total: number;
  answers: Record<number, unknown>;
  finishedAt: number;
}
