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
    <section className="temp-ui" aria-label="Flash card progress">
      <h2>{unmarked === 0 && review === 0 ? 'Deck complete' : 'Deck progress'}</h2>
      <p>
        Known {known} / {items.length} · Review {review} · Not marked {unmarked}
      </p>

      <div role="group" aria-label="Deck actions">
        {review > 0 && (
          <button type="button" onClick={onReviewAgain}>
            Review again ({review} {review === 1 ? 'card' : 'cards'})
          </button>
        )}
        {reviewOnly && (
          <button type="button" onClick={onShowAll}>Show all cards</button>
        )}
        <button type="button" onClick={onRegenerate} disabled={isLoading}>
          Regenerate deck
        </button>
      </div>
    </section>
  );
}
