import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import type { Folder } from '../types/library';
import { countAnswered, scoreItems } from '../formats/grading';
import type { Answer, QuizItem } from '../types/quiz';
import { LocalQuizRepository } from './LocalQuizRepository';
import { LIBRARY_CHANGED, type QuizRepository } from './QuizRepository';

// Repository for the logged-in user (null for guests)
export function useRepository(): QuizRepository | null {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  return useMemo(() => (uid ? new LocalQuizRepository(uid) : null), [uid]);
}

// Re-render when saved data changes
export function useLibraryVersion(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(LIBRARY_CHANGED, bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(LIBRARY_CHANGED, bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  return version;
}

// Folders
export function useFolders(repo: QuizRepository | null): Folder[] {
  const version = useLibraryVersion();
  const [folders, setFolders] = useState<Folder[]>([]);

  useEffect(() => {
    if (!repo) {
      setFolders([]);
      return;
    }
    let active = true;
    void repo.listFolders().then((list) => {
      if (active) setFolders(list);
    });
    return () => {
      active = false;
    };
  }, [repo, version]);

  return folders;
}

// Attempts
export function useRecordAttempt(
  quizId: string | null,
  items: QuizItem[],
  answers: Record<number, Answer>
) {
  const repo = useRepository();
  const recorded = useRef(false);
  const answered = countAnswered(items, answers);

  useEffect(() => {
    recorded.current = false;
  }, [quizId]);

  useEffect(() => {
    if (answered === 0) recorded.current = false;
  }, [answered]);

  useEffect(() => {
    if (!repo || !quizId || recorded.current) return;
    if (items.length === 0 || answered < items.length) return;

    recorded.current = true;
    const { score, total } = scoreItems(items, answers);
    void repo.saveAttempt({ quizId, score, total, answers, finishedAt: Date.now() });
  }, [repo, quizId, items, answers, answered]);
}
