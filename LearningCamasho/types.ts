
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  VOCABULARY = 'VOCABULARY',
  PHRASAL_VERBS = 'PHRASAL_VERBS',
  GRAMMAR = 'GRAMMAR',
  WRITING = 'WRITING',
  STUDY_PLAN = 'STUDY_PLAN',
  TUTOR = 'TUTOR',
  LIBRARY = 'LIBRARY',
}

export enum Difficulty {
  B2 = 'B2',
  C1 = 'C1',
  C2 = 'C2',
}

export interface VocabCard {
  word: string;
  definition: string;
  example: string;
  synonyms: string[];
  collocations: string[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  description: string;
  isLocked: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizMistake extends QuizQuestion {
  userWrongAnswer: string; // The option string the user chose
  timestamp: number;
  topic: string;
}

export interface WritingFeedback {
  score: number; // 0-20 scale typically used in Cambridge
  strengths: string[];
  weaknesses: string[];
  correction: string; // Rewritten version
  generalAdvice: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface WordFormationExercise {
  sentence: string; // "The _____ was unexpected."
  root: string;     // "ARRIVE"
  answer: string;   // "ARRIVAL"
}
