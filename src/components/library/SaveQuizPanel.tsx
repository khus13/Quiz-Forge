import React, { useEffect, useState } from 'react';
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
    return <p className="temp-ui" role="status">Saved</p>;
  }

  if (!user) {
    return (
      <div className="temp-ui">
        <button type="button" onClick={onLoginRequired}>Log in to save</button>
      </div>
    );
  }

  return (
    <div className="temp-ui">
      <form onSubmit={handleSave}>
        <label>
          Save to{' '}
          <select value={selected} onChange={(e) => setChoice(e.target.value)} disabled={busy}>
            {offerNew && <option value={NEW_FOLDER}>New folder: {subjectName}</option>}
            {folders.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
            <option value={UNSORTED}>Unsorted</option>
          </select>
        </label>
        <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
