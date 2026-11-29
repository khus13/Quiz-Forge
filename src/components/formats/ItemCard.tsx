import type { Answer, FlashcardState, OptionLabel, QuizItem } from '../../types/quiz';
import { QuizCard } from '../QuizCard';
import { FillBlankCard } from './FillBlankCard';
import { FlashCard } from './FlashCard';
import { TrueFalseCard } from './TrueFalseCard';

interface ItemCardProps {
  item: QuizItem;
  index: number;
  answer: Answer | undefined;
  onAnswer: (itemId: number, answer: Answer) => void;
}

export function ItemCard({ item, index, answer, onAnswer }: ItemCardProps) {
  switch (item.format) {
    case 'mcq':
      return (
        <QuizCard
          question={item}
          index={index}
          selectedAnswer={answer as OptionLabel | undefined}
          onSelectAnswer={onAnswer}
        />
      );
    case 'true_false':
      return (
        <TrueFalseCard
          item={item}
          index={index}
          answer={typeof answer === 'boolean' ? answer : undefined}
          onAnswer={onAnswer}
        />
      );
    case 'fill_blank':
      return (
        <FillBlankCard
          item={item}
          index={index}
          answer={typeof answer === 'string' ? answer : undefined}
          onAnswer={onAnswer}
        />
      );
    case 'flashcard':
      return (
        <FlashCard
          item={item}
          index={index}
          answer={answer === 'known' || answer === 'review' ? (answer as FlashcardState) : undefined}
          onAnswer={onAnswer}
        />
      );
    default:
      return null;
  }
}
