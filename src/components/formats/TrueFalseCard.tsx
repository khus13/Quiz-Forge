import type { TrueFalseItem } from '../../types/quiz';
import { MathText } from '../MathText';

interface TrueFalseCardProps {
  item: TrueFalseItem;
  index: number;
  answer: boolean | undefined;
  onAnswer: (itemId: number, answer: boolean) => void;
}

const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const;

export function TrueFalseCard({ item, index, answer, onAnswer }: TrueFalseCardProps) {
  const isAnswered = answer !== undefined;
  const isCorrect = answer === item.answer;

  return (
    <article className="temp-ui" aria-label={`Statement ${index + 1}`}>
      {/* Header */}
      <p>
        Statement {index + 1} · {DIFFICULTY_LABELS[item.difficulty] ?? 'Medium'} · {item.concept_tested}
      </p>

      {/* Statement */}
      <MathText text={item.statement} />

      {/* Choices */}
      <div role="group" aria-label="Your answer">
        {[true, false].map((value) => (
          <button
            key={String(value)}
            type="button"
            onClick={() => onAnswer(item.id, value)}
            disabled={isAnswered}
            aria-pressed={answer === value}
          >
            {value ? 'True' : 'False'}
          </button>
        ))}
      </div>

      {/* Feedback */}
      {isAnswered && (
        <div role="status">
          <p>
            <strong>{isCorrect ? 'Correct.' : 'Incorrect.'}</strong> The statement is{' '}
            {item.answer ? 'true' : 'false'}.
          </p>
          <MathText text={item.explanation} />
        </div>
      )}
    </article>
  );
}
