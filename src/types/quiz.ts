export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type OptionLabel = 'A' | 'B' | 'C' | 'D';

export type DifficultyMix = 'Balanced' | 'Easy-heavy' | 'Hard-heavy';

export type QuizFormat = 'mcq' | 'true_false' | 'fill_blank' | 'flashcard';

export interface QuizOption {
  label: OptionLabel;
  text: string;
}

export interface SolutionStep {
  step: number;
  action: string;
  result: string;
}

// Items
interface BaseItem {
  id: number;
  difficulty: DifficultyLevel;
  concept_tested: string;
}

export interface McqItem extends BaseItem {
  format: 'mcq';
  question: string;
  options: QuizOption[];
  correct_answer: OptionLabel;
  solution_steps: SolutionStep[];
  common_mistake: string;
}

export interface TrueFalseItem extends BaseItem {
  format: 'true_false';
  statement: string;
  answer: boolean;
  explanation: string;
}

export interface FillBlankItem extends BaseItem {
  format: 'fill_blank';
  sentence: string;
  accepted_answers: string[];
  numeric_tolerance?: number;
  explanation: string;
}

export interface FlashcardItem extends BaseItem {
  format: 'flashcard';
  front: string;
  back: string;
}

export type QuizItem = McqItem | TrueFalseItem | FillBlankItem | FlashcardItem;

export type QuizQuestion = McqItem;

// Answers
export type FlashcardState = 'known' | 'review';

export type Answer = OptionLabel | boolean | string | FlashcardState;

// Payloads
export interface QuizPayload {
  format: QuizFormat;
  subject: string;
  topic: string;
  notes_sufficient: boolean;
  warnings: string[];
  quiz: QuizItem[];
  model?: string;
}

export interface GenerateQuizRequest {
  format: QuizFormat;
  subject: string;
  topic: string;
  notes: string;
  count: number;
  mix: DifficultyMix;
  hardMathMode: boolean;
}
