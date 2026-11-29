import type { Attempt, Folder, SavedQuiz } from '../types/library';

export const LIBRARY_CHANGED = 'quizforge:library-changed';
export const NOTES_PREVIEW_LENGTH = 300;
export const FOLDER_NAME_MAX = 60;

export interface QuizRepository {
  listFolders(): Promise<Folder[]>;
  createFolder(name: string): Promise<Folder>;
  renameFolder(id: string, name: string): Promise<void>;
  deleteFolder(id: string): Promise<void>;
  listQuizzes(folderId?: string | null): Promise<SavedQuiz[]>;
  saveQuiz(quiz: Omit<SavedQuiz, 'id' | 'createdAt'>): Promise<SavedQuiz>;
  deleteQuiz(id: string): Promise<void>;
  listAttempts(quizId?: string): Promise<Attempt[]>;
  saveAttempt(attempt: Omit<Attempt, 'id'>): Promise<Attempt>;
}
