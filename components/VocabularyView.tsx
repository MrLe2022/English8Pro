
import React, { useState, useEffect } from 'react';
import { VocabularyItem } from '../types';

interface VocabularyViewProps {
  vocabulary: VocabularyItem[];
  unitTitle: string;
}

const VocabularyView: React.FC<VocabularyViewProps> = ({ vocabulary, unitTitle }) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        const englishVoices = availableVoices.filter(voice => voice.lang.startsWith('en'));
        setVoices(englishVoices);
        const defaultVoice = englishVoices.find(v => v.name === 'Google US English') || englishVoices[0];
        setSelectedVoice(defaultVoice || null);
      }
    };

    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const handleSpeak = (text: string) => {
    if (!selectedVoice) {
      alert('No voice selected or available.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        Vocabulary: <span className="text-indigo-600">{unitTitle}</span>
      </h2>
      <p className="text-lg text-gray-600 mb-6">Learn the key words for this unit. Click the <i className="fas fa-volume-up"></i> icon to hear the pronunciation.</p>
      
      {voices.length > 0 && (
         <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
            <label htmlFor="voice-select" className="block text-sm font-medium text-gray-700 mb-2">
              Select a Voice:
            </label>
            <select
              id="voice-select"
              value={selectedVoice?.name || ''}
              onChange={(e) => {
                const voice = voices.find(v => v.name === e.target.value);
                setSelectedVoice(voice || null);
              }}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              {voices.map(voice => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
         </div>
      )}

      <div className="space-y-6">
        {vocabulary.map((item, index) => (
          <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row gap-0 items-start">
            {item.imageUrl && (
              <div className="w-full md:w-48 flex-shrink-0">
                <img src={item.imageUrl} alt={item.word} className="w-full h-48 md:h-full object-cover" />
              </div>
            )}
            <div className="flex-grow p-6">
              <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-4">
                      <h3 className="text-2xl font-bold text-indigo-700">{item.word}</h3>
                      <button 
                          onClick={() => handleSpeak(item.word)} 
                          className="text-indigo-500 hover:text-indigo-700 transition-colors"
                          aria-label={`Listen to ${item.word}`}
                      >
                          <i className="fas fa-volume-up text-xl"></i>
                      </button>
                  </div>
                <span className="text-gray-500 italic">{item.pronunciation}</span>
              </div>
              <p className="text-gray-700 mb-3">{item.definition}</p>
              <div className="p-3 bg-gray-100 rounded-md">
                <p className="text-gray-600">
                  <i className="fas fa-quote-left mr-2 text-gray-400"></i>
                  {item.example}
                  <i className="fas fa-quote-right ml-2 text-gray-400"></i>
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-gray-600 mb-2 italic">
                      <span className="font-semibold text-sky-600">[Nghĩa]:</span> {item.vietnameseDefinition}
                  </p>
                  <div className="p-3 bg-sky-50 rounded-md">
                      <p className="text-gray-600 italic">
                          <span className="font-semibold text-sky-600">[Ví dụ]:</span> {item.vietnameseExample}
                      </p>
                  </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VocabularyView;