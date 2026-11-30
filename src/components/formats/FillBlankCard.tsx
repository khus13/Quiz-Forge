import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { FillBlankItem } from '../../types/quiz';
import { isCorrect } from '../../formats/grading';
import { MathText } from '../MathText';

interface FillBlankCardProps {
  item: FillBlankItem;
  index: number;
  answer: string | undefined;
  onAnswer: (itemId: number, answer: string) => void;
}

const DIFFICULTY_META = {
  easy: { label: 'Easy', className: 'text-emerald-700 dark:text-emerald-400' },
  medium: { label: 'Medium', className: 'text-amber-700 dark:text-amber-400' },
  hard: { label: 'Hard', className: 'text-rose-700 dark:text-rose-400' },
} as const;

export function FillBlankCard({ item, index, answer, onAnswer }: FillBlankCardProps) {
  const [draft, setDraft] = useState('');
  const isAnswered = answer !== undefined;
  const correct = isCorrect(item, answer);
  const [before, after = ''] = item.sentence.split('___');
  const [mainAnswer, ...otherAnswers] = item.accepted_answers;
  const difficulty = DIFFICULTY_META[item.difficulty];

  useEffect(() => {
    if (answer === undefined) setDraft('');
  }, [answer]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.trim()) onAnswer(item.id, draft.trim());
  };

  return (
    <article
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      aria-label={`Blank ${index + 1}`}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span className="font-mono font-semibold tabular-nums text-slate-500 dark:text-slate-400">
          Blank {index + 1}
        </span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className={`font-semibold ${difficulty.className}`}>{difficulty.label}</span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
        <span className="font-medium text-slate-600 dark:text-slate-300">{item.concept_tested}</span>
      </header>

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-base leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100">
          <MathText text={before} />
          <input
            className="mx-1.5 inline-block min-h-11 w-48 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 disabled:bg-slate-100 disabled:text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800"
            value={isAnswered ? answer : draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={isAnswered}
            aria-label={`Answer for blank ${index + 1}`}
            autoComplete="off"
            spellCheck={false}
          />
          <MathText text={after} />
        </div>
        {!isAnswered && (
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Check answer
            </button>
          </div>
        )}
      </form>

      {isAnswered && (
        <div
          role="status"
          className={`mt-4 rounded-xl border p-4 ${
            correct
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100'
              : 'border-rose-200 bg-rose-50/70 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100'
          }`}
        >
          <p className="text-sm">
            <strong>{correct ? 'Correct.' : 'Incorrect.'}</strong>{' '}
            Answer: <MathText text={mainAnswer ?? ''} />
            {otherAnswers.length > 0 && ` (also accepted: ${otherAnswers.join(', ')})`}
          </p>
          <div className="mt-2 text-sm leading-relaxed">
            <MathText text={item.explanation} />
          </div>
        </div>
      )}
    </article>
  );
}
