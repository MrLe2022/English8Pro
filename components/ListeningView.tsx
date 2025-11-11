
import React, { useState } from 'react';
import { ListeningLesson } from '../types';
import Button from './Button';

interface ListeningViewProps {
  lesson: ListeningLesson;
  onStartQuiz: () => void;
}

const ListeningView: React.FC<ListeningViewProps> = ({ lesson, onStartQuiz }) => {
  const [showTranscript, setShowTranscript] = useState(false);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">{lesson.title}</h2>
        <p className="text-lg text-gray-600 mb-6">Listen to the audio carefully. You can view the transcript if you need help. Then, start the quiz to test your understanding.</p>

        <div className="mb-6">
          <audio controls className="w-full">
            <source src={lesson.audioUrl} type="audio/mpeg" />
            Your browser does not support the audio element.
          </audio>
        </div>

        <div className="mb-8">
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
          >
            {showTranscript ? 'Hide' : 'Show'} Transcript
            <i className={`fas fa-chevron-down ml-2 transition-transform ${showTranscript ? 'rotate-180' : ''}`}></i>
          </button>
          {showTranscript && (
            <div className="mt-4 p-4 bg-gray-50 border rounded-lg max-h-60 overflow-y-auto">
              <p className="text-gray-700 whitespace-pre-wrap">{lesson.transcript}</p>
            </div>
          )}
        </div>
        
        <div className="text-center">
            <Button onClick={onStartQuiz} variant="secondary">
                <i className="fas fa-rocket mr-2"></i> Start Listening Quiz
            </Button>
        </div>
      </div>
    </div>
  );
};

export default ListeningView;
