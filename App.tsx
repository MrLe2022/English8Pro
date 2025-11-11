
import React, { useState, useMemo } from 'react';
import { units } from './data/english8';
import type { Unit, QuizResult, QuizQuestion } from './types';
import Header from './components/Header';
import Card from './components/Card';
import Button from './components/Button';
import Quiz from './components/Quiz';
import Results from './components/Results';
import VocabularyView from './components/VocabularyView';
import GrammarView from './components/GrammarView';
import ListeningView from './components/ListeningView';
import { useLocalStorage } from './hooks/useLocalStorage';


type View = 'unit-selection' | 'unit-menu' | 'vocabulary' | 'grammar' | 'lesson-list' | 'lesson-view' | 'listening-list' | 'listening-view' | 'quiz' | 'results';
type QuizSource = 'lesson' | 'listening' | 'review';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('unit-selection');
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedListeningLessonId, setSelectedListeningLessonId] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<any[]>([]);
  const [quizSource, setQuizSource] = useState<QuizSource | null>(null);
  const [reviewQuestions, setReviewQuestions] = useState<QuizQuestion[]>([]);
  const [quizResults] = useLocalStorage<QuizResult[]>('quizResults', []);

  const selectedUnit = useMemo(() => units.find(u => u.id === selectedUnitId), [selectedUnitId]);
  const selectedLesson = useMemo(() => selectedUnit?.lessons.find(l => l.id === selectedLessonId), [selectedUnit, selectedLessonId]);
  const selectedListeningLesson = useMemo(() => selectedUnit?.listeningLessons?.find(l => l.id === selectedListeningLessonId), [selectedUnit, selectedListeningLessonId]);

  const handleSelectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setCurrentView('unit-menu');
  };

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setSelectedListeningLessonId(null);
    handleStartQuiz('lesson'); // Skip lesson view and start quiz directly
  };

  const handleSelectListeningLesson = (lessonId: string) => {
    setSelectedListeningLessonId(lessonId);
    setSelectedLessonId(null);
    setCurrentView('listening-view');
  }
  
  const handleStartQuiz = (source: QuizSource) => {
    setUserAnswers([]);
    setQuizSource(source);
    setCurrentView('quiz');
  };
  
  const handleStartReviewSession = () => {
    const completedLessonIds = new Set(quizResults.map(r => r.lessonId));
    
    const allCompletedQuestions: QuizQuestion[] = units.flatMap(unit => {
        const lessonQuestions = unit.lessons
            .filter(lesson => completedLessonIds.has(lesson.id))
            .flatMap(lesson => lesson.quiz);
            
        const listeningQuestions = unit.listeningLessons
            ? unit.listeningLessons
                .filter(lesson => completedLessonIds.has(lesson.id))
                .flatMap(lesson => lesson.quiz)
            : [];
            
        return [...lessonQuestions, ...listeningQuestions];
    });

    if (allCompletedQuestions.length < 1) {
        alert("You haven't completed any quizzes yet. Finish a lesson to start reviewing!");
        return;
    }

    const shuffled = allCompletedQuestions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, 10);
    
    setReviewQuestions(selectedQuestions);
    handleStartQuiz('review');
  };


  const handleFinishQuiz = (answers: any[]) => {
    setUserAnswers(answers);
    setCurrentView('results');
  };
  
  const handleBackToQuizSourceList = () => {
      if (quizSource === 'lesson') {
          setCurrentView('lesson-list');
      } else if (quizSource === 'listening') {
          setCurrentView('listening-list');
      } else if (quizSource === 'review') {
          resetToHome();
      }
      setQuizSource(null);
  }

  const handleBack = () => {
    if (currentView === 'results' || currentView === 'quiz') {
      if (quizSource === 'lesson') setCurrentView('lesson-list');
      else if (quizSource === 'listening') setCurrentView('listening-list');
      else if (quizSource === 'review') resetToHome();
    } else if (currentView === 'lesson-view') {
        setCurrentView('lesson-list');
    } else if (currentView === 'listening-view') {
        setCurrentView('listening-list');
    } else if (currentView === 'vocabulary' || currentView === 'grammar' || currentView === 'lesson-list' || currentView === 'listening-list') {
      setCurrentView('unit-menu');
    } else if (currentView === 'unit-menu') {
      setSelectedUnitId(null);
      setCurrentView('unit-selection');
    }
  };
  
  const getBackText = () => {
    switch (currentView) {
        case 'unit-menu':
            return 'Units';
        case 'lesson-list':
        case 'vocabulary':
        case 'grammar':
        case 'listening-list':
            return 'Unit Menu';
        case 'lesson-view':
            return 'Practice Lessons';
        case 'listening-view':
            return 'Listening Lessons';
        case 'quiz':
        case 'results':
            if (quizSource === 'review') return 'Home';
            return quizSource === 'lesson' ? 'Practice Lessons' : 'Listening Lessons';
        default:
            return '';
    }
}


  const resetToHome = () => {
      setSelectedUnitId(null);
      setSelectedLessonId(null);
      setSelectedListeningLessonId(null);
      setUserAnswers([]);
      setQuizSource(null);
      setCurrentView('unit-selection');
  }

  const currentQuizData = useMemo(() => {
    if (quizSource === 'lesson' && selectedLesson) {
        return { questions: selectedLesson.quiz, title: selectedLesson.title, id: selectedLesson.id };
    }
    if (quizSource === 'listening' && selectedListeningLesson) {
        return { questions: selectedListeningLesson.quiz, title: selectedListeningLesson.title, id: selectedListeningLesson.id };
    }
    if (quizSource === 'review') {
        return { questions: reviewQuestions, title: "Review Session", id: "review-session" };
    }
    return null;
  }, [quizSource, selectedLesson, selectedListeningLesson, reviewQuestions]);


  const renderContent = () => {
    switch (currentView) {
      case 'unit-selection':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {quizResults.length > 0 && (
                 <div className="md:col-span-2 lg:col-span-3">
                    <div 
                        className="bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl shadow-lg p-8 text-center cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform"
                        onClick={handleStartReviewSession}
                    >
                        <i className="fas fa-brain text-5xl mb-4"></i>
                        <h3 className="text-3xl font-bold">Start Review Session</h3>
                        <p className="mt-2 text-lg">Practice a mix of questions from your completed units.</p>
                    </div>
                </div>
            )}
            {units.map(unit => (
              <Card 
                key={unit.id}
                title={unit.title}
                description={unit.description}
                vietnameseDescription={unit.vietnameseDescription}
                imageUrl={unit.imageUrl}
                onClick={() => handleSelectUnit(unit.id)}
              />
            ))}
          </div>
        );
      case 'unit-menu':
        if (!selectedUnit) return null;
        
        // Special enhanced menu for Unit 12
        if (selectedUnit.id === 'unit12') {
          const menuItems = [
            { view: 'vocabulary', title: 'Learn Vocabulary', icon: 'fa-spell-check', image: 'https://images.unsplash.com/photo-1610996614432-35a0245661b4?q=80&w=600&auto=format&fit=crop' },
            { view: 'grammar', title: 'Study Grammar', icon: 'fa-book', image: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=600&auto=format&fit=crop' },
            ...((selectedUnit.listeningLessons && selectedUnit.listeningLessons.length > 0) ? [{ view: 'listening-list', title: 'Listening Practice', icon: 'fa-headphones', image: 'https://images.unsplash.com/photo-1614728263952-84ea256ec346?q=80&w=600&auto=format&fit=crop' }] : []),
            { view: 'lesson-list', title: 'Practice', icon: 'fa-pencil-alt', image: 'https://images.unsplash.com/photo-1517976487-1512752192e8?q=80&w=600&auto=format&fit=crop' }
          ];

          return (
             <div>
                <h2 className="text-4xl font-bold mb-2 text-gray-800">{selectedUnit.title}</h2>
                <p className="text-lg text-gray-600 mb-8">{selectedUnit.vietnameseDescription}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {menuItems.map(item => (
                    <div
                      key={item.view}
                      onClick={() => setCurrentView(item.view as View)}
                      className="relative rounded-xl shadow-lg overflow-hidden cursor-pointer h-48 group text-white"
                    >
                      <img src={item.image} alt={item.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black bg-opacity-50 group-hover:bg-opacity-40 transition-all duration-300 flex flex-col justify-center items-center p-4">
                        <i className={`fas ${item.icon} text-5xl mb-4 opacity-80 group-hover:opacity-100 transition-opacity`}></i>
                        <h3 className="text-2xl font-bold">{item.title}</h3>
                      </div>
                    </div>
                  ))}
                </div>
            </div>
          );
        }

        // Default menu for all other units
        return (
            <div>
                <h2 className="text-4xl font-bold mb-2 text-gray-800">{selectedUnit.title}</h2>
                <p className="text-lg text-gray-600 mb-8">{selectedUnit.vietnameseDescription}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div onClick={() => setCurrentView('vocabulary')} className="bg-white rounded-xl shadow-lg p-6 text-center cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform group border-t-8 border-indigo-500">
                        <i className="fas fa-spell-check text-5xl text-indigo-500 mb-4 transition-transform duration-300 group-hover:scale-110"></i>
                        <h3 className="text-2xl font-bold text-gray-800">Learn Vocabulary</h3>
                    </div>

                    <div onClick={() => setCurrentView('grammar')} className="bg-white rounded-xl shadow-lg p-6 text-center cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform group border-t-8 border-green-500">
                        <i className="fas fa-book text-5xl text-green-500 mb-4 transition-transform duration-300 group-hover:scale-110"></i>
                        <h3 className="text-2xl font-bold text-gray-800">Study Grammar</h3>
                    </div>
                    
                    {selectedUnit.listeningLessons && selectedUnit.listeningLessons.length > 0 && (
                        <div onClick={() => setCurrentView('listening-list')} className="bg-white rounded-xl shadow-lg p-6 text-center cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform group border-t-8 border-blue-500">
                            <i className="fas fa-headphones text-5xl text-blue-500 mb-4 transition-transform duration-300 group-hover:scale-110"></i>
                            <h3 className="text-2xl font-bold text-gray-800">Listening Practice</h3>
                        </div>
                    )}

                    <div onClick={() => setCurrentView('lesson-list')} className="bg-white rounded-xl shadow-lg p-6 text-center cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform group border-t-8 border-yellow-500">
                        <i className="fas fa-pencil-alt text-5xl text-yellow-500 mb-4 transition-transform duration-300 group-hover:scale-110"></i>
                        <h3 className="text-2xl font-bold text-gray-800">Practice</h3>
                    </div>
                </div>
            </div>
        );
      case 'vocabulary':
        if (!selectedUnit) return null;
        return <VocabularyView vocabulary={selectedUnit.vocabulary} unitTitle={selectedUnit.title} />;
      case 'grammar':
        if (!selectedUnit) return null;
        return <GrammarView grammar={selectedUnit.grammar} unitTitle={selectedUnit.title} />;
      case 'lesson-list':
        if (!selectedUnit) return null;
        return (
          <div>
            <h2 className="text-4xl font-bold mb-6 text-gray-800">Practice: {selectedUnit.title}</h2>
            <div className="space-y-4">
              {selectedUnit.lessons.map(lesson => (
                <div key={lesson.id} className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
                    <div>
                        <h3 className="text-2xl font-semibold text-indigo-700">{lesson.title}</h3>
                    </div>
                    <Button onClick={() => handleSelectLesson(lesson.id)}>
                        Start
                    </Button>
                </div>
              ))}
            </div>
          </div>
        );
       case 'lesson-view':
        if (!selectedLesson) return null;
        return (
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto">
             <h2 className="text-4xl font-bold mb-6 text-gray-800">{selectedLesson.title}</h2>
             <div className="prose lg:prose-xl text-gray-700" dangerouslySetInnerHTML={{ __html: selectedLesson.content }} />
             <div className="text-center mt-10">
                <Button onClick={() => handleStartQuiz('lesson')} variant="secondary">
                    <i className="fas fa-rocket mr-2"></i> Start Quiz
                </Button>
             </div>
          </div>
        );
      case 'listening-list':
        if (!selectedUnit || !selectedUnit.listeningLessons) return null;
        return (
          <div>
            <h2 className="text-4xl font-bold mb-6 text-gray-800">Listening: {selectedUnit.title}</h2>
            <div className="space-y-4">
              {selectedUnit.listeningLessons.map(lesson => (
                <div key={lesson.id} className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
                    <div>
                        <h3 className="text-2xl font-semibold text-blue-700">{lesson.title}</h3>
                    </div>
                    <Button onClick={() => handleSelectListeningLesson(lesson.id)}>
                        Start
                    </Button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'listening-view':
        if (!selectedListeningLesson) return null;
        return <ListeningView lesson={selectedListeningLesson} onStartQuiz={() => handleStartQuiz('listening')} />;
      case 'quiz':
        if (!currentQuizData) return <div>Loading quiz...</div>;
        return <Quiz questions={currentQuizData.questions} onFinish={handleFinishQuiz} lessonTitle={currentQuizData.title} />;
      case 'results':
        if (!currentQuizData) return <div>Loading results...</div>;
        return <Results 
                  questions={currentQuizData.questions} 
                  userAnswers={userAnswers}
                  lessonId={currentQuizData.id}
                  onRetry={() => {
                    if (quizSource === 'review') {
                        handleStartReviewSession();
                    } else {
                        handleStartQuiz(quizSource!);
                    }
                  }}
                  onBackToLessons={quizSource === 'review' ? resetToHome : handleBackToQuizSourceList}
                  isReviewSession={quizSource === 'review'}
                  backButtonText={quizSource === 'review' ? 'Back to Home' : 'Back to Lessons'}
               />;
      default:
        return <div>Select a Unit</div>;
    }
  };

  return (
    <div className="min-h-screen bg-indigo-50 font-sans">
      <Header onHomeClick={resetToHome} />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {currentView !== 'unit-selection' && (
             <div className="mb-6">
                <button onClick={handleBack} className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors">
                    <i className="fas fa-arrow-left mr-2"></i> 
                    Back to {getBackText()}
                </button>
            </div>
        )}
        {renderContent()}
      </main>
      <footer className="text-center py-6 text-gray-500">
        <p>&copy; 2024 English Fun. Happy Learning!</p>
        <p className="mt-2 text-sm text-indigo-400">Dành riêng cho con gái: Nam Phương tẹt</p>
      </footer>
    </div>
  );
};

export default App;