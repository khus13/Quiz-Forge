import { CheckCircle2, XCircle } from 'lucide-react';
import type { TrueFalseItem } from '../../types/quiz';
import { MathText } from '../MathText';

interface TrueFalseCardProps {
  item: TrueFalseItem;
  index: number;
  answer: boolean | undefined;
  onAnswer: (itemId: number, answer: boolean) => void;
}

const DIFFICULTY_META = {
  easy: { label: 'Easy', className: 'text-emerald-700 dark:text-emerald-400' },
  medium: { label: 'Medium', className: 'text-amber-700 dark:text-amber-400' },
  hard: { label: 'Hard', className: 'text-rose-700 dark:text-rose-400' },
} as const;

export function TrueFalseCard({ item, index, answer, onAnswer }: TrueFalseCardProps) {
  const isAnswered = answer !== undefined;
  const isCorrect = answer === item.answer;
  const difficulty = DIFFICULTY_META[item.difficulty];

  return (
    <article
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      aria-label={`Statement ${index + 1}`}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span className="font-mono font-semibold tabular-nums text-slate-500 dark:text-slate-400">
          Statement {index + 1}
        </span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className={`font-semibold ${difficulty.className}`}>{difficulty.label}</span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className="font-medium text-slate-600 dark:text-slate-300">{item.concept_tested}</span>
        {isAnswered && (
          <span
            className={`ml-auto inline-flex items-center gap-1.5 font-semibold ${
              isCorrect
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4" aria-hidden="true" />
            )}
            {isCorrect ? 'Correct' : 'Incorrect'}
          </span>
        )}
      </header>

      <div className="mt-4 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
        <MathText text={item.statement} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Your answer">
        {[true, false].map((value) => {
          const isSelected = answer === value;
          const isCorrectOption = value === item.answer;
          let stateClasses =
            'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-sky-400 hover:bg-sky-50/70 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-slate-800/70';

          if (isAnswered) {
            if (isCorrectOption) {
              stateClasses =
                'border-emerald-500 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500/70 dark:bg-emerald-950/40 dark:text-emerald-100';
            } else if (isSelected) {
              stateClasses =
                'border-rose-500 bg-rose-50/80 text-rose-950 dark:border-rose-500/70 dark:bg-rose-950/40 dark:text-rose-100';
            } else {
              stateClasses =
                'border-slate-200 bg-slate-50/40 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-950/30 dark:text-slate-400';
            }
          }

          return (
            <button
              key={String(value)}
              type="button"
              onClick={() => onAnswer(item.id, value)}
              disabled={isAnswered}
              aria-pressed={isSelected}
              className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-default ${stateClasses}`}
            >
              <span>{value ? 'True' : 'False'}</span>
              {isAnswered && isCorrectOption && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              )}
              {isAnswered && isSelected && !isCorrectOption && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          role="status"
          className={`mt-4 rounded-xl border p-4 ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100'
              : 'border-rose-200 bg-rose-50/70 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100'
          }`}
        >
          <p className="text-sm font-semibold">
            The statement is {item.answer ? 'true' : 'false'}.
          </p>
          <div className="mt-2 text-sm leading-relaxed">
            <MathText text={item.explanation} />
          </div>
        </div>
      )}
    </article>
  );
}
