import type { Answer, QuizItem } from '../../types/quiz';

interface FlashcardSummaryProps {
  items: QuizItem[];
  answers: Record<number, Answer>;
  reviewOnly: boolean;
  onReviewAgain: () => void;
  onShowAll: () => void;
  onRegenerate: () => void;
  isLoading: boolean;
}

const secondaryButtonClassName =
  'inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

export function FlashcardSummary({
  items,
  answers,
  reviewOnly,
  onReviewAgain,
  onShowAll,
  onRegenerate,
  isLoading,
}: FlashcardSummaryProps) {
  const known = items.filter((i) => answers[i.id] === 'known').length;
  const review = items.filter((i) => answers[i.id] === 'review').length;
  const unmarked = items.length - known - review;

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      aria-label="Flash card progress"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {unmarked === 0 && review === 0 ? 'Deck complete' : 'Deck progress'}
        </h2>
        <p className="text-sm tabular-nums text-slate-600 dark:text-slate-300">
          {known} of {items.length} known
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 py-3 dark:divide-slate-800 dark:border-slate-800">
        <div className="px-3 first:pl-0">
          <dt className="text-xs text-slate-500 dark:text-slate-400">Known</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {known}
          </dd>
        </div>
        <div className="px-3">
          <dt className="text-xs text-slate-500 dark:text-slate-400">Review</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-amber-700 dark:text-amber-400">
            {review}
          </dd>
        </div>
        <div className="px-3 last:pr-0">
          <dt className="text-xs text-slate-500 dark:text-slate-400">Not marked</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums text-slate-800 dark:text-slate-200">
            {unmarked}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Deck actions">
        {review > 0 && (
          <button
            type="button"
            onClick={onReviewAgain}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Review again ({review} {review === 1 ? 'card' : 'cards'})
          </button>
        )}
        {reviewOnly && (
          <button type="button" onClick={onShowAll} className={secondaryButtonClassName}>
            Show all cards
          </button>
        )}
        <button
          type="button"
          onClick={onRegenerate}
          disabled={isLoading}
          className={secondaryButtonClassName}
        >
          Regenerate deck
        </button>
      </div>
    </section>
  );
}
