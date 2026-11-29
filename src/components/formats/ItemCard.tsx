import type { Answer, OptionLabel, QuizItem } from '../../types/quiz';
import { QuizCard } from '../QuizCard';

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
    default:
      return null;
  }
}
