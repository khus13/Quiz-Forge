import { CheckCircle2, RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FlashcardItem, FlashcardState } from '../../types/quiz';
import { MathText } from '../MathText';

interface FlashCardProps {
  item: FlashcardItem;
  index: number;
  answer: FlashcardState | undefined;
  onAnswer: (itemId: number, answer: FlashcardState) => void;
}

const DIFFICULTY_META = {
  easy: { label: 'Easy', className: 'text-emerald-700 dark:text-emerald-400' },
  medium: { label: 'Medium', className: 'text-amber-700 dark:text-amber-400' },
  hard: { label: 'Hard', className: 'text-rose-700 dark:text-rose-400' },
} as const;

const secondaryButtonClassName =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

export function FlashCard({ item, index, answer, onAnswer }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false);
  const difficulty = DIFFICULTY_META[item.difficulty];

  useEffect(() => {
    if (answer === undefined) setFlipped(false);
  }, [answer]);

  return (
    <article
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      aria-label={`Card ${index + 1}`}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span className="font-mono font-semibold tabular-nums text-slate-500 dark:text-slate-400">
          Card {index + 1}
        </span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className={`font-semibold ${difficulty.className}`}>{difficulty.label}</span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className="font-medium text-slate-600 dark:text-slate-300">{item.concept_tested}</span>
      </header>

      <div
        aria-live="polite"
        className="mt-4 flex min-h-48 flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/60"
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {flipped ? 'Back' : 'Front'}
        </span>
        <div className="mt-4 text-lg font-medium leading-relaxed text-slate-900 dark:text-slate-100">
          <MathText text={flipped ? item.back : item.front} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Card actions">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          {flipped ? 'Show front' : 'Flip card'}
        </button>
        {flipped && answer === undefined && (
          <>
            <button
              type="button"
              onClick={() => onAnswer(item.id, 'known')}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 transition-colors duration-150 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100 dark:hover:bg-emerald-950/70"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Know it
            </button>
            <button
              type="button"
              onClick={() => onAnswer(item.id, 'review')}
              className={secondaryButtonClassName}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Review again
            </button>
          </>
        )}
      </div>

      {answer !== undefined && (
        <p
          role="status"
          className={`mt-3 text-sm font-medium ${
            answer === 'known'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-amber-700 dark:text-amber-400'
          }`}
        >
          {answer === 'known' ? 'Marked as known.' : 'Marked for review.'}
        </p>
      )}
    </article>
  );
}
