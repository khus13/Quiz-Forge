import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Folder, FolderOpen, FolderPlus, Pencil, Trash2, X } from 'lucide-react';
import { FORMAT_LABELS } from '../../formats/grading';
import { useFolders, useLibraryVersion, useRepository } from '../../storage/useLibrary';
import type { Attempt, SavedQuiz } from '../../types/library';

const UNSORTED = '__unsorted__';

interface LibraryScreenProps {
  onOpenQuiz: (quiz: SavedQuiz) => void;
  onClose: () => void;
}

const primaryButtonClassName =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600';

const secondaryButtonClassName =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

const destructiveButtonClassName =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 transition-colors duration-150 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/40';

const inputClassName =
  'min-h-11 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

export function LibraryScreen({ onOpenQuiz, onClose }: LibraryScreenProps) {
  const repo = useRepository();
  const version = useLibraryVersion();
  const folders = useFolders(repo);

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

  const quizzesIn = (folderId: string | null) => quizzes.filter((q) => q.folderId === folderId);
  const lastAttempt = (quizId: string) => attempts.find((a) => a.quizId === quizId);
  const formatDate = (ms: number) => new Date(ms).toLocaleDateString();

  if (!repo) {
    return (
      <section className="space-y-5" aria-label="My quizzes">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Library</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">My quizzes</h2>
          </div>
          <button type="button" onClick={onClose} className={secondaryButtonClassName}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
        </header>
        <p className="text-sm text-slate-600 dark:text-slate-300">Log in to see your saved quizzes.</p>
      </section>
    );
  }

  if (openFolderId) {
    const folderId = openFolderId === UNSORTED ? null : openFolderId;
    const name = folderId ? folders.find((f) => f.id === folderId)?.name ?? 'Folder' : 'Unsorted';
    const list = quizzesIn(folderId);

    return (
      <section className="space-y-5" aria-label={name}>
        <header className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={() => setOpenFolderId(null)}
                className="rounded-sm hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:hover:text-sky-400"
              >
                My quizzes
              </button>
              <span aria-hidden="true"> / </span>
              {name}
            </p>
            <h2 className="mt-1 break-words text-xl font-semibold text-slate-900 dark:text-slate-100">{name}</h2>
          </div>
          <button type="button" onClick={() => setOpenFolderId(null)} className={secondaryButtonClassName}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All folders
          </button>
        </header>

        {error && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
            {error}
          </p>
        )}
        {list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
            No saved quizzes in this folder yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {list.map((quiz) => {
              const last = lastAttempt(quiz.id);
              return (
                <li key={quiz.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-slate-900 dark:text-slate-100">{quiz.topic}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {FORMAT_LABELS[quiz.format] ?? FORMAT_LABELS.mcq}
                      <span aria-hidden="true"> · </span>
                      {quiz.items.length} {quiz.items.length === 1 ? 'item' : 'items'}
                      <span aria-hidden="true"> · </span>
                      {formatDate(quiz.createdAt)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {last
                        ? quiz.format === 'flashcard'
                          ? `Last: ${last.score}/${last.total} known`
                          : `Last score ${last.score}/${last.total}`
                        : 'Not taken yet'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:shrink-0">
                    <button type="button" onClick={() => onOpenQuiz(quiz)} className={primaryButtonClassName}>
                      {last ? 'Retake' : 'Take quiz'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuiz(quiz)}
                      className={destructiveButtonClassName}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    );
  }

  const unsortedCount = quizzesIn(null).length;

  return (
    <section className="space-y-6" aria-label="My quizzes">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Library</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">My quizzes</h2>
        </div>
        <button type="button" onClick={onClose} className={secondaryButtonClassName}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to generator
        </button>
      </header>

      <form onSubmit={handleCreate} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="new-folder-name" className="sr-only">New folder name</label>
        <input
          id="new-folder-name"
          className={`${inputClassName} flex-1`}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Create a folder, e.g. Calculus"
        />
        <button type="submit" className={primaryButtonClassName}>
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          Create folder
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </p>
      )}

      {folders.length === 0 && unsortedCount === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center dark:border-slate-700">
          <Folder className="mx-auto h-6 w-6 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">No folders or saved quizzes yet</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Create a folder or save a generated quiz to get started.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {folders.map((folder) => {
            const count = quizzesIn(folder.id).length;
            return (
              <li key={folder.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                {renamingId === folder.id ? (
                  <form onSubmit={handleRename} className="flex min-w-0 flex-1 flex-wrap gap-2">
                    <label className="sr-only" htmlFor={`rename-folder-${folder.id}`}>Folder name</label>
                    <input
                      id={`rename-folder-${folder.id}`}
                      className={`${inputClassName} flex-1`}
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      autoFocus
                    />
                    <button type="submit" className={primaryButtonClassName}>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Save
                    </button>
                    <button type="button" onClick={() => setRenamingId(null)} className={secondaryButtonClassName}>
                      <X className="h-4 w-4" aria-hidden="true" />
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setOpenFolderId(folder.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                    >
                      <FolderOpen className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-slate-900 dark:text-slate-100">{folder.name}</span>
                        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                          {count} {count === 1 ? 'quiz' : 'quizzes'}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                    <div className="flex flex-wrap gap-2 sm:shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(folder.id);
                          setRenameValue(folder.name);
                        }}
                        className={secondaryButtonClassName}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFolder(folder.id, folder.name)}
                        className={destructiveButtonClassName}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
          {unsortedCount > 0 && (
            <li className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setOpenFolderId(UNSORTED)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <Folder className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-slate-900 dark:text-slate-100">Unsorted</span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                    {unsortedCount} {unsortedCount === 1 ? 'quiz' : 'quizzes'}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
