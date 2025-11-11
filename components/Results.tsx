import React, { useEffect, useMemo } from 'react';
import type { QuizQuestion, QuizResult } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Button from './Button';

interface ResultsProps {
  questions: QuizQuestion[];
  userAnswers: any[];
  lessonId: string;
  onRetry: () => void;
  onBackToLessons: () => void;
  isReviewSession?: boolean;
  backButtonText?: string;
}

const normalizeAnswer = (answer: any): string => {
  if (typeof answer !== 'string') return '';
  return answer.trim().toLowerCase().replace(/[.,!?;]$/, '');
}

const Results: React.FC<ResultsProps> = ({ questions, userAnswers, lessonId, onRetry, onBackToLessons, isReviewSession = false, backButtonText }) => {
  const [results, setResults] = useLocalStorage<QuizResult[]>('quizResults', []);
  
  const score = useMemo(() => {
      return userAnswers.reduce((acc, answer, index) => {
          const question = questions[index];
          if (!question) return acc;
          let isCorrect = false;
          switch (question.type) {
              case 'multiple-choice':
                  isCorrect = answer === question.correctAnswerIndex;
                  break;
              case 'fill-in-the-blank':
                  isCorrect = question.correctAnswers.map(normalizeAnswer).includes(normalizeAnswer(answer));
                  break;
              case 'rearrange-words':
                  isCorrect = normalizeAnswer(answer) === normalizeAnswer(question.correctSentence);
                  break;
              case 'sentence-transformation':
                  isCorrect = normalizeAnswer(answer) === normalizeAnswer(question.correctAnswer);
                  break;
          }
          return isCorrect ? acc + 1 : acc;
      }, 0);
  }, [questions, userAnswers]);

  const percentage = Math.round((score / questions.length) * 100);

  useEffect(() => {
    if (isReviewSession) {
        return; // Do not save review session results
    }
    const newResult: QuizResult = {
      lessonId,
      score,
      totalQuestions: questions.length,
      timestamp: Date.now(),
    };
    const otherResults = results.filter(r => r.lessonId !== lessonId);
    setResults([...otherResults, newResult]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, score, questions.length, isReviewSession]);

  const getMessage = () => {
    if (percentage === 100) return "Perfect Score! You're a genius!";
    if (percentage >= 80) return "Excellent work! You've mastered this!";
    if (percentage >= 60) return "Good job! A little more practice will make perfect.";
    return "Nice try! Review the explanations and try again.";
  };
  
  const renderUserAnswer = (question: QuizQuestion, answer: any) => {
      if (answer === null || answer === undefined) return <span className="italic text-gray-500">No answer</span>;
      if (question.type === 'multiple-choice') {
          return question.options[answer] || <span className="italic text-gray-500">Invalid option</span>;
      }
      return answer;
  }
  
  const renderCorrectAnswer = (question: QuizQuestion) => {
      switch(question.type) {
          case 'multiple-choice':
              return question.options[question.correctAnswerIndex];
          case 'fill-in-the-blank':
              return question.correctAnswers.join(' / ');
          case 'rearrange-words':
              return question.correctSentence;
          case 'sentence-transformation':
              return question.correctAnswer;
      }
  }

  const checkCorrectness = (question: QuizQuestion, answer: any): boolean => {
      if (answer === null || answer === undefined) return false;
      let isCorrect = false;
      switch (question.type) {
          case 'multiple-choice':
              isCorrect = answer === question.correctAnswerIndex;
              break;
          case 'fill-in-the-blank':
              isCorrect = question.correctAnswers.map(normalizeAnswer).includes(normalizeAnswer(answer));
              break;
          case 'rearrange-words':
              isCorrect = normalizeAnswer(answer) === normalizeAnswer(question.correctSentence);
              break;
          case 'sentence-transformation':
              isCorrect = normalizeAnswer(answer) === normalizeAnswer(question.correctAnswer);
              break;
      }
      return isCorrect;
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
       <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 mb-8 text-center">
            <h2 className="text-4xl font-extrabold text-indigo-600 mb-2">Quiz Complete!</h2>
            <p className="text-lg text-gray-600 mb-6">{getMessage()}</p>
            <div className="text-6xl font-bold text-green-500 mb-2">{score} / {questions.length}</div>
            <div className="text-2xl font-semibold text-gray-700">({percentage}%)</div>
       </div>

        <div className="space-y-6">
            {questions.map((question, index) => {
                const userAnswer = userAnswers[index];
                const isCorrect = checkCorrectness(question, userAnswer);

                return (
                    <div key={question.id} className="bg-white rounded-xl shadow-lg p-6 border-l-8" style={{borderColor: isCorrect ? '#22c55e' : '#ef4444'}}>
                        <p className="text-xl font-semibold text-gray-800 mb-4">{index + 1}. {
                          question.type === 'multiple-choice' ? question.questionText : 
                          question.type === 'fill-in-the-blank' ? question.questionText.replace(/______/g, '...') :
                          question.type === 'rearrange-words' ? question.instruction :
                          question.type === 'sentence-transformation' ? question.instruction : ''
                        }</p>
                        <p className={`text-lg mb-2 p-3 rounded-md ${isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                            Your answer: <span className="font-bold">{renderUserAnswer(question, userAnswer)}</span>
                        </p>
                        {!isCorrect && (
                            <p className="text-lg mb-2 p-3 rounded-md bg-green-100">
                                Correct answer: <span className="font-bold">{renderCorrectAnswer(question)}</span>
                            </p>
                        )}
                        <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                            <p className="font-bold text-yellow-800">Explanation:</p>
                            <p className="text-yellow-700 mb-2">{question.explanation}</p>
                            {question.vietnameseExplanation && (
                               <p className="text-sky-700 italic">
                                    <span className="font-semibold text-sky-800">[Giải thích]:</span> {question.vietnameseExplanation}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-10">
            <Button onClick={onRetry} variant="secondary">
                <i className="fas fa-redo-alt mr-2"></i> Try Again
            </Button>
            <Button onClick={onBackToLessons} variant="ghost">
                <i className="fas fa-arrow-left mr-2"></i> {backButtonText || 'Back to Lessons'}
            </Button>
        </div>
    </div>
  );
};

export default Results;