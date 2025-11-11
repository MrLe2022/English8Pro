
export interface Question {
  id: string;
  type: 'multiple-choice';
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  vietnameseExplanation: string;
}

export interface FillInTheBlankQuestion {
  id: string;
  type: 'fill-in-the-blank';
  questionText: string; // e.g., "My sister loves ______ with her friends." The blank is '______'.
  correctAnswers: string[]; // Allows for multiple correct spellings or forms
  explanation: string;
  vietnameseExplanation: string;
}

export interface RearrangeWordsQuestion {
  id: string;
  type: 'rearrange-words';
  instruction: string;
  words: string[];
  correctSentence: string;
  explanation: string;
  vietnameseExplanation: string;
}

export interface SentenceTransformationQuestion {
  id: string;
  type: 'sentence-transformation';
  instruction: string;
  originalSentence: string;
  correctAnswer: string;
  explanation: string;
  vietnameseExplanation: string;
}

export type QuizQuestion = Question | FillInTheBlankQuestion | RearrangeWordsQuestion | SentenceTransformationQuestion;

export interface Lesson {
  id: string;
  title: string;
  content: string; // HTML content
  quiz: QuizQuestion[];
}

export interface ListeningLesson {
    id: string;
    title: string;
    audioUrl: string;
    transcript: string;
    quiz: QuizQuestion[];
}

export interface VocabularyItem {
  word: string;
  pronunciation: string;
  definition: string;
  vietnameseDefinition: string;
  example: string;
  vietnameseExample: string;
  imageUrl?: string;
}

export interface GrammarItem {
  topic: string;
  explanation: string;
  vietnameseExplanation: string;
  examples: string[];
  vietnameseExamples: string[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  vietnameseDescription: string;
  imageUrl: string;
  vocabulary: VocabularyItem[];
  grammar: GrammarItem[];
  lessons: Lesson[];
  listeningLessons?: ListeningLesson[];
}

export interface QuizResult {
  lessonId: string;
  score: number;
  totalQuestions: number;
  timestamp: number;
}