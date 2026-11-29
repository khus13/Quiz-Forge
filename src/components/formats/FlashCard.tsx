import { useEffect, useState } from 'react';
import type { FlashcardItem, FlashcardState } from '../../types/quiz';
import { MathText } from '../MathText';

interface FlashCardProps {
  item: FlashcardItem;
  index: number;
  answer: FlashcardState | undefined;
  onAnswer: (itemId: number, answer: FlashcardState) => void;
}

const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const;

export function FlashCard({ item, index, answer, onAnswer }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (answer === undefined) setFlipped(false);
  }, [answer]);

  return (
    <article className="temp-ui" aria-label={`Card ${index + 1}`}>
      {/* Header */}
      <p>
        Card {index + 1} · {DIFFICULTY_LABELS[item.difficulty] ?? 'Medium'} · {item.concept_tested}
      </p>

      {/* Face */}
      <div aria-live="polite">
        <p>{flipped ? 'Back' : 'Front'}</p>
        <MathText text={flipped ? item.back : item.front} />
      </div>

      {/* Actions */}
      <div role="group" aria-label="Card actions">
        <button type="button" onClick={() => setFlipped((f) => !f)}>
          {flipped ? 'Show front' : 'Flip'}
        </button>
        {flipped && answer === undefined && (
          <>
            <button type="button" onClick={() => onAnswer(item.id, 'known')}>Know it</button>
            <button type="button" onClick={() => onAnswer(item.id, 'review')}>Review again</button>
          </>
        )}
      </div>

      {/* Status */}
      {answer !== undefined && (
        <p role="status">{answer === 'known' ? 'Marked as known.' : 'Marked for review.'}</p>
      )}
    </article>
  );
}
