import React, { useEffect, useState } from 'react';
import { FORMAT_LABELS } from '../../formats/grading';
import { useFolders, useLibraryVersion, useRepository } from '../../storage/useLibrary';
import type { Attempt, SavedQuiz } from '../../types/library';

const UNSORTED = '__unsorted__';

interface LibraryScreenProps {
  onOpenQuiz: (quiz: SavedQuiz) => void;
  onClose: () => void;
}

export function LibraryScreen({ onOpenQuiz, onClose }: LibraryScreenProps) {
  const repo = useRepository();
  const version = useLibraryVersion();
  const folders = useFolders(repo);

  // State
  const [quizzes, setQuizzes] = useState<SavedQuiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!repo) return;
    let active = true;
    void Promise.all([repo.listQuizzes(), repo.listAttempts()]).then(([q, a]) => {
      if (!active) return;
      setQuizzes(q);
      setAttempts(a);
    });
    return () => {
      active = false;
    };
  }, [repo, version]);

  useEffect(() => {
    if (openFolderId && openFolderId !== UNSORTED && !folders.some((f) => f.id === openFolderId)) {
      setOpenFolderId(null);
    }
  }, [folders, openFolderId]);

  // Actions
  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await repo!.createFolder(newName);
      setNewName('');
    });
  };

  const handleRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingId) return;
    void run(async () => {
      await repo!.renameFolder(renamingId, renameValue);
      setRenamingId(null);
    });
  };

  const handleDeleteFolder = (id: string, name: string) => {
    if (!window.confirm(`Delete the folder "${name}"? Its quizzes will move to Unsorted.`)) return;
    void run(() => repo!.deleteFolder(id));
  };

  const handleDeleteQuiz = (quiz: SavedQuiz) => {
    if (!window.confirm(`Delete "${quiz.topic}"? This also deletes its scores.`)) return;
    void run(() => repo!.deleteQuiz(quiz.id));
  };

  // Helpers
  const quizzesIn = (folderId: string | null) => quizzes.filter((q) => q.folderId === folderId);
  const lastAttempt = (quizId: string) => attempts.find((a) => a.quizId === quizId);
  const formatDate = (ms: number) => new Date(ms).toLocaleDateString();

  // Render: guest
  if (!repo) {
    return (
      <section className="temp-ui" aria-label="My quizzes">
        <p>Log in to see your saved quizzes.</p>
        <button type="button" onClick={onClose}>Back</button>
      </section>
    );
  }

  // Render: quizzes in one folder
  if (openFolderId) {
    const folderId = openFolderId === UNSORTED ? null : openFolderId;
    const name = folderId ? folders.find((f) => f.id === folderId)?.name : 'Unsorted';
    const list = quizzesIn(folderId);

    return (
      <section className="temp-ui" aria-label={name}>
        <h2>{name}</h2>
        <div>
          <button type="button" onClick={() => setOpenFolderId(null)}>All folders</button>
        </div>

        {error && <p role="alert">{error}</p>}
        {list.length === 0 && <p>No saved quizzes in this folder yet.</p>}

        <ul>
          {list.map((quiz) => {
            const last = lastAttempt(quiz.id);
            return (
              <li key={quiz.id}>
                <span>
                  <strong>{quiz.topic}</strong> · {FORMAT_LABELS[quiz.format] ?? FORMAT_LABELS.mcq} · {quiz.items.length} items · {formatDate(quiz.createdAt)}
                  {last
                    ? quiz.format === 'flashcard'
                      ? ` · Last: ${last.score}/${last.total} known`
                      : ` · Last score ${last.score}/${last.total}`
                    : ' · Not taken yet'}
                </span>
                <button type="button" onClick={() => onOpenQuiz(quiz)}>{last ? 'Retake' : 'Take'}</button>
                <button type="button" onClick={() => handleDeleteQuiz(quiz)}>Delete</button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  // Render: folder list
  const unsortedCount = quizzesIn(null).length;

  return (
    <section className="temp-ui" aria-label="My quizzes">
      <h2>My quizzes</h2>
      <div>
        <button type="button" onClick={onClose}>Back to generator</button>
      </div>

      <form onSubmit={handleCreate}>
        <label>
          New folder{' '}
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Calculus" />
        </label>
        <button type="submit">Create</button>
      </form>

      {error && <p role="alert">{error}</p>}
      {folders.length === 0 && unsortedCount === 0 && <p>No folders yet. Create one, or save a generated quiz.</p>}

      <ul>
        {folders.map((folder) =>
          renamingId === folder.id ? (
            <li key={folder.id}>
              <form onSubmit={handleRename}>
                <input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} autoFocus />
                <button type="submit">Save</button>
                <button type="button" onClick={() => setRenamingId(null)}>Cancel</button>
              </form>
            </li>
          ) : (
            <li key={folder.id}>
              <span>
                <strong>{folder.name}</strong> ({quizzesIn(folder.id).length})
              </span>
              <button type="button" onClick={() => setOpenFolderId(folder.id)}>Open</button>
              <button
                type="button"
                onClick={() => {
                  setRenamingId(folder.id);
                  setRenameValue(folder.name);
                }}
              >
                Rename
              </button>
              <button type="button" onClick={() => handleDeleteFolder(folder.id, folder.name)}>Delete</button>
            </li>
          )
        )}

        {unsortedCount > 0 && (
          <li>
            <span>
              <strong>Unsorted</strong> ({unsortedCount})
            </span>
            <button type="button" onClick={() => setOpenFolderId(UNSORTED)}>Open</button>
          </li>
        )}
      </ul>
    </section>
  );
}
