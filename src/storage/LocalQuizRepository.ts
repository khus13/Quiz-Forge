import type { Attempt, Folder, SavedQuiz } from '../types/library';
import {
  FOLDER_NAME_MAX,
  LIBRARY_CHANGED,
  NOTES_PREVIEW_LENGTH,
  type QuizRepository,
} from './QuizRepository';

// Storage format
const STORAGE_PREFIX = 'quizforge-data-v1';
const VERSION = 1;

interface StoredData {
  version: typeof VERSION;
  folders: Folder[];
  quizzes: SavedQuiz[];
  attempts: Attempt[];
}

const emptyData = (): StoredData => ({ version: VERSION, folders: [], quizzes: [], attempts: [] });

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Repository
export class LocalQuizRepository implements QuizRepository {
  private readonly key: string;

  constructor(uid: string) {
    this.key = `${STORAGE_PREFIX}:${uid}`;
  }

  private read(): StoredData {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return emptyData();
      const data = JSON.parse(raw) as Partial<StoredData>;
      if (data.version !== VERSION) return emptyData();
      return {
        version: VERSION,
        folders: data.folders ?? [],
        quizzes: data.quizzes ?? [],
        attempts: data.attempts ?? [],
      };
    } catch {
      return emptyData();
    }
  }

  private write(data: StoredData) {
    try {
      window.localStorage.setItem(this.key, JSON.stringify(data));
    } catch {
      throw new Error('Storage is full. Delete some saved quizzes and try again.');
    }
    window.dispatchEvent(new Event(LIBRARY_CHANGED));
  }

  private validName(data: StoredData, name: string, ignoreId?: string): string {
    const clean = name.trim();
    if (!clean) throw new Error('Please enter a folder name.');
    if (clean.length > FOLDER_NAME_MAX) throw new Error(`Folder names can be up to ${FOLDER_NAME_MAX} characters.`);
    if (data.folders.some((f) => f.id !== ignoreId && sameName(f.name, clean))) {
      throw new Error(`A folder named "${clean}" already exists.`);
    }
    return clean;
  }

  // Folders
  async listFolders() {
    return [...this.read().folders].sort((a, b) => a.name.localeCompare(b.name));
  }

  async createFolder(name: string) {
    const data = this.read();
    const folder: Folder = { id: crypto.randomUUID(), name: this.validName(data, name), createdAt: Date.now() };
    data.folders.push(folder);
    this.write(data);
    return folder;
  }

  async renameFolder(id: string, name: string) {
    const data = this.read();
    const folder = data.folders.find((f) => f.id === id);
    if (!folder) throw new Error('Folder not found.');
    folder.name = this.validName(data, name, id);
    this.write(data);
  }

  async deleteFolder(id: string) {
    const data = this.read();
    data.folders = data.folders.filter((f) => f.id !== id);
    data.quizzes = data.quizzes.map((q) => (q.folderId === id ? { ...q, folderId: null } : q));
    this.write(data);
  }

  // Quizzes
  async listQuizzes(folderId?: string | null) {
    const quizzes = this.read().quizzes;
    const filtered = folderId === undefined ? quizzes : quizzes.filter((q) => q.folderId === folderId);
    return [...filtered].sort((a, b) => b.createdAt - a.createdAt);
  }

  async saveQuiz(quiz: Omit<SavedQuiz, 'id' | 'createdAt'>) {
    const data = this.read();
    const saved: SavedQuiz = {
      ...quiz,
      notesPreview: quiz.notesPreview.slice(0, NOTES_PREVIEW_LENGTH),
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    data.quizzes.push(saved);
    this.write(data);
    return saved;
  }

  async deleteQuiz(id: string) {
    const data = this.read();
    data.quizzes = data.quizzes.filter((q) => q.id !== id);
    data.attempts = data.attempts.filter((a) => a.quizId !== id);
    this.write(data);
  }

  // Attempts
  async listAttempts(quizId?: string) {
    const attempts = this.read().attempts;
    const filtered = quizId === undefined ? attempts : attempts.filter((a) => a.quizId === quizId);
    return [...filtered].sort((a, b) => b.finishedAt - a.finishedAt);
  }

  async saveAttempt(attempt: Omit<Attempt, 'id'>) {
    const data = this.read();
    const saved: Attempt = { ...attempt, id: crypto.randomUUID() };
    data.attempts.push(saved);
    this.write(data);
    return saved;
  }
}
