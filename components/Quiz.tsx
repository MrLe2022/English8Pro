import React, { useState, useEffect } from 'react';
import type { QuizQuestion } from '../types';
import Button from './Button';

interface QuizProps {
  questions: QuizQuestion[];
  onFinish: (answers: any[]) => void;
  lessonTitle: string;
}

const normalizeAnswer = (answer: string): string => {
  if (typeof answer !== 'string') return '';
  return answer.trim().toLowerCase().replace(/[.,!?;]$/, '');
}

const Quiz: React.FC<QuizProps> = ({ questions, onFinish, lessonTitle }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<any[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<any>(null);
  const [answerStatus, setAnswerStatus] = useState<'unanswered' | 'correct' | 'incorrect'>('unanswered');
  const [feedback, setFeedback] = useState<{ message: string; type: 'correct' | 'incorrect' } | null>(null);
  // State specific for rearrange-words question type
  const [rearrangedWords, setRearrangedWords] = useState<string[]>([]);

  const currentQuestion = questions[currentQuestionIndex];
  
  useEffect(() => {
    // Reset temporary states when question changes
    setCurrentAnswer(null);
    setAnswerStatus('unanswered');
    setFeedback(null);
    if (currentQuestion.type === 'rearrange-words') {
        setRearrangedWords([]);
    }
  }, [currentQuestionIndex, currentQuestion.type]);


  const progress = ((currentQuestionIndex) / questions.length) * 100;

  const handleCheckAnswer = () => {
    if (currentAnswer === null || currentAnswer === '' || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) return;
    
    let isCorrect = false;
    switch (currentQuestion.type) {
      case 'multiple-choice':
        isCorrect = currentAnswer === currentQuestion.correctAnswerIndex;
        break;
      case 'fill-in-the-blank':
        isCorrect = currentQuestion.correctAnswers.map(normalizeAnswer).includes(normalizeAnswer(currentAnswer));
        break;
      case 'rearrange-words':
        isCorrect = normalizeAnswer(currentAnswer) === normalizeAnswer(currentQuestion.correctSentence);
        break;
      case 'sentence-transformation':
        isCorrect = normalizeAnswer(currentAnswer) === normalizeAnswer(currentQuestion.correctAnswer);
        break;
    }

    setAnswerStatus(isCorrect ? 'correct' : 'incorrect');

    const correctMessages = ["Chính xác!", "Đúng rồi!", "Phương giỏi quá!"];
    const incorrectMessages = ["Gần đúng rồi!", "Cố lên chút nữa Phương nhé!"];

    if (isCorrect) {
      const message = correctMessages[Math.floor(Math.random() * correctMessages.length)];
      setFeedback({ message, type: 'correct' });
    } else {
      const message = incorrectMessages[Math.floor(Math.random() * incorrectMessages.length)];
      setFeedback({ message, type: 'incorrect' });
    }
    
    setTimeout(() => {
        setFeedback(null);
    }, 1500);
  };

  const handleNext = () => {
    if (currentAnswer === null) {
      // For question types that can have empty answers, we should save an empty string
      const defaultEmptyAnswer = '';
      const newAnswers = [...userAnswers, defaultEmptyAnswer];
       setUserAnswers(newAnswers);
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            onFinish(newAnswers);
        }
        return;
    }
    
    const newAnswers = [...userAnswers, currentAnswer];
    setUserAnswers(newAnswers);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      onFinish(newAnswers);
    }
  };

  const renderQuestionBody = () => {
    switch (currentQuestion.type) {
      case 'multiple-choice':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, index) => {
               const getOptionClassName = (): string => {
                const baseClasses = 'p-4 rounded-lg border-2 text-left transition-all duration-200 text-lg font-medium w-full disabled:cursor-not-allowed disabled:opacity-75';
                if (answerStatus === 'unanswered') {
                  return `${baseClasses} ${currentAnswer === index 
                    ? 'bg-indigo-500 border-indigo-600 text-white scale-105 shadow-lg' 
                    : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-indigo-100 hover:border-indigo-300'}`;
                }
                const isCorrectAnswer = index === currentQuestion.correctAnswerIndex;
                const isSelectedAnswer = index === currentAnswer;
                if (isCorrectAnswer) return `${baseClasses} bg-green-500 border-green-600 text-white scale-105 shadow-lg`;
                if (isSelectedAnswer && !isCorrectAnswer) return `${baseClasses} bg-red-500 border-red-600 text-white`;
                return `${baseClasses} bg-gray-100 border-gray-200 text-gray-400`;
              };

              return (
              <button
                key={index}
                onClick={() => { if (answerStatus === 'unanswered') { setCurrentAnswer(index); } }}
                disabled={answerStatus !== 'unanswered'}
                className={getOptionClassName()}
              >
                <span className={`font-bold mr-3 ${currentAnswer === index && answerStatus === 'unanswered' ? 'text-white' : 'text-indigo-600'}`}>{String.fromCharCode(65 + index)}.</span> {option}
              </button>
            )})}
          </div>
        );
      case 'fill-in-the-blank':
        const parts = currentQuestion.questionText.split('______');
        return (
            <div className="text-2xl md:text-3xl font-semibold text-gray-800 flex flex-wrap items-center justify-center gap-2">
                <span>{parts[0]}</span>
                <input
                    type="text"
                    value={currentAnswer || ''}
                    onChange={(e) => { if (answerStatus === 'unanswered') setCurrentAnswer(e.target.value) }}
                    disabled={answerStatus !== 'unanswered'}
                    className="flex-grow p-2 border-b-2 border-indigo-300 focus:border-indigo-500 outline-none text-center text-2xl font-bold text-indigo-600 bg-indigo-50 rounded-md w-48"
                    aria-label="Fill in the blank"
                />
                <span>{parts[1]}</span>
            </div>
        );
      case 'rearrange-words':
        const availableWords = currentQuestion.words.map((word, index) => ({ word, originalIndex: index }))
            .filter(({ originalIndex }) => !rearrangedWords.some(rw => rw.endsWith(`-${originalIndex}`)));

        return (
          <div>
            <p className="text-xl text-gray-700 mb-4">{currentQuestion.instruction}</p>
            <div className="min-h-[6rem] bg-gray-100 p-4 rounded-lg mb-4 flex flex-wrap gap-2 items-center border-2">
              {rearrangedWords.map((wordWithIndex, i) => (
                <button 
                  key={i} 
                  className="bg-indigo-500 text-white px-3 py-2 rounded-md text-lg font-semibold"
                  onClick={() => {
                      if (answerStatus === 'unanswered') {
                          const newRearranged = rearrangedWords.filter((_, idx) => i !== idx);
                          setRearrangedWords(newRearranged);
                          setCurrentAnswer(newRearranged.map(w => w.split('-')[0]).join(' '));
                      }
                  }}
                  disabled={answerStatus !== 'unanswered'}
                >
                  {wordWithIndex.split('-')[0]}
                </button>
              ))}
              {rearrangedWords.length === 0 && <span className="text-gray-400">Click words below to build the sentence...</span>}
            </div>
             <div className="flex flex-wrap gap-2 mb-4 justify-center">
              {availableWords.map(({word, originalIndex}) => {
                  return (
                    <button
                        key={originalIndex}
                        onClick={() => {
                            if (answerStatus === 'unanswered') {
                                const newSentence = [...rearrangedWords, `${word}-${originalIndex}`];
                                setRearrangedWords(newSentence);
                                setCurrentAnswer(newSentence.map(w => w.split('-')[0]).join(' '));
                            }
                        }}
                        disabled={answerStatus !== 'unanswered'}
                        className="bg-white border-2 border-gray-300 px-3 py-2 rounded-md text-lg font-semibold hover:bg-gray-200 transition text-gray-800"
                    >{word}</button>
                  )
              })}
            </div>
          </div>
        );
      case 'sentence-transformation':
        return (
          <div>
            <p className="text-xl text-gray-700 mb-2">{currentQuestion.instruction}</p>
            <p className="text-xl text-indigo-700 font-semibold bg-gray-100 p-4 rounded-lg mb-4">"{currentQuestion.originalSentence}"</p>
            <textarea
              value={currentAnswer || ''}
              onChange={(e) => { if (answerStatus === 'unanswered') setCurrentAnswer(e.target.value) }}
              disabled={answerStatus !== 'unanswered'}
              rows={3}
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-indigo-500 text-lg"
              placeholder="Your answer..."
              aria-label="Rewrite the sentence"
            />
          </div>
        );
      default:
        return <div>Unsupported question type</div>;
    }
  };


  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 relative">
        {feedback && (
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 p-5 rounded-lg text-white text-3xl font-bold shadow-2xl ${feedback.type === 'correct' ? 'bg-green-500' : 'bg-red-500'}`}>
            {feedback.message}
          </div>
        )}
        <div className={`transition-opacity duration-300 ${feedback ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
          <h2 className="text-xl md:text-2xl font-bold text-indigo-700 mb-2">{lessonTitle}</h2>
          <p className="text-gray-500 mb-4">Question {currentQuestionIndex + 1} of {questions.length}</p>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
            <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}/>
          </div>

          <div className="mb-8 min-h-[200px] flex items-center justify-center">
              <div className="w-full">
                  {(currentQuestion.type === 'multiple-choice') && (
                      <p className="text-2xl md:text-3xl font-semibold text-gray-800 mb-6 text-center">{currentQuestion.questionText}</p>
                  )}
                  {renderQuestionBody()}
              </div>
          </div>

          <div className="mt-10 text-right">
            {answerStatus === 'unanswered' ? (
              <Button
                onClick={handleCheckAnswer}
                disabled={currentAnswer === null || currentAnswer === '' || (Array.isArray(currentAnswer) && currentAnswer.length === 0)}
                className="disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
              >
                Check Answer <i className="fas fa-question-circle ml-2"></i>
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                variant={answerStatus === 'correct' ? 'secondary' : 'primary'}
              >
                {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                <i className="fas fa-arrow-right ml-2"></i>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quiz;
