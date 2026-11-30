import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogIn, Save } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { useFolders, useRepository } from '../../storage/useLibrary';
import type { SavedQuiz } from '../../types/library';
import type { QuizPayload } from '../../types/quiz';

const NEW_FOLDER = '__new__';
const UNSORTED = '__unsorted__';

interface SaveQuizPanelProps {
  payload: QuizPayload;
  subject: string;
  topic: string;
  notes: string;
  savedQuizId: string | null;
  onSaved: (quiz: SavedQuiz) => void;
  onLoginRequired: () => void;
}

export function SaveQuizPanel({
  payload,
  subject,
  topic,
  notes,
  savedQuizId,
  onSaved,
  onLoginRequired,
}: SaveQuizPanelProps) {
  const { user } = useAuth();
  const repo = useRepository();
  const folders = useFolders(repo);

  // State
  const [choice, setChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setChoice('');
    setError(null);
  }, [payload]);

  // Default folder from Subject
  const subjectName = (payload.subject || subject).trim();
  const match = folders.find((f) => f.name.toLowerCase() === subjectName.toLowerCase());
  const offerNew = Boolean(subjectName) && !match;
  const selected = choice || (match ? match.id : offerNew ? NEW_FOLDER : UNSORTED);

  // Save
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    setBusy(true);
    setError(null);
    try {
      const folderId =
        selected === NEW_FOLDER
          ? (await repo.createFolder(subjectName)).id
          : selected === UNSORTED
            ? null
            : selected;

      const saved = await repo.saveQuiz({
        folderId,
        format: payload.format,
        subject: subjectName,
        topic: (payload.topic || topic).trim() || 'Practice Quiz',
        items: payload.quiz,
        notesPreview: notes.trim(),
      });
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the quiz. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // Render
  if (savedQuizId) {
    return (
      <p className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400" role="status">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        Saved
      </p>
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={onLoginRequired}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Log in to save
      </button>
    );
  }

  return (
    <div className="min-w-0">
      <form onSubmit={handleSave} className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          Save to
          <select
            className="min-h-10 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            value={selected}
            onChange={(e) => setChoice(e.target.value)}
            disabled={busy}
          >
            {offerNew && <option value={NEW_FOLDER}>New folder: {subjectName}</option>}
            {folders.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
            <option value={UNSORTED}>Unsorted</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {busy ? 'Saving…' : 'Save'}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
