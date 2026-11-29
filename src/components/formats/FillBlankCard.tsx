import React, { useEffect, useState } from 'react';
import type { FillBlankItem } from '../../types/quiz';
import { isCorrect } from '../../formats/grading';
import { MathText } from '../MathText';

interface FillBlankCardProps {
  item: FillBlankItem;
  index: number;
  answer: string | undefined;
  onAnswer: (itemId: number, answer: string) => void;
}

const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const;

export function FillBlankCard({ item, index, answer, onAnswer }: FillBlankCardProps) {
  const [draft, setDraft] = useState('');
  const isAnswered = answer !== undefined;
  const correct = isCorrect(item, answer);
  const [before, after = ''] = item.sentence.split('___');
  const [mainAnswer, ...otherAnswers] = item.accepted_answers;

  useEffect(() => {
    if (answer === undefined) setDraft('');
  }, [answer]);

  // Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.trim()) onAnswer(item.id, draft.trim());
  };

  return (
    <article className="temp-ui" aria-label={`Blank ${index + 1}`}>
      {/* Header */}
      <p>
        Blank {index + 1} · {DIFFICULTY_LABELS[item.difficulty] ?? 'Medium'} · {item.concept_tested}
      </p>

      {/* Sentence + input */}
      <form onSubmit={handleSubmit}>
        <MathText text={before} />
        <input
          value={isAnswered ? answer : draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={isAnswered}
          aria-label={`Answer for blank ${index + 1}`}
          autoComplete="off"
          spellCheck={false}
        />
        <MathText text={after} />
        {!isAnswered && (
          <button type="submit" disabled={!draft.trim()}>
            Check
          </button>
        )}
      </form>

      {/* Feedback */}
      {isAnswered && (
        <div role="status">
          <p>
            <strong>{correct ? 'Correct.' : 'Incorrect.'}</strong> Answer: {mainAnswer}
            {otherAnswers.length > 0 && ` (also accepted: ${otherAnswers.join(', ')})`}
          </p>
          <MathText text={item.explanation} />
        </div>
      )}
    </article>
  );
}
