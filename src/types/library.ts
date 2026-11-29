import type { QuizFormat, QuizItem } from './quiz';

export type { QuizFormat } from './quiz';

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
  items: QuizItem[];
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
