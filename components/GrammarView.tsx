
import React from 'react';
import { GrammarItem } from '../types';

interface GrammarViewProps {
  grammar: GrammarItem[];
  unitTitle: string;
}

const GrammarView: React.FC<GrammarViewProps> = ({ grammar, unitTitle }) => {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">
        Grammar: <span className="text-indigo-600">{unitTitle}</span>
      </h2>
      <p className="text-lg text-gray-600 mb-8">Understand the grammar rules for this unit.</p>
      <div className="space-y-6">
        {grammar.map((item, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
            <h3 className="text-2xl font-bold text-green-700 mb-3">{item.topic}</h3>
            
            {/* English Explanation */}
            <p className="text-gray-700 mb-4 whitespace-pre-line">{item.explanation}</p>
            
            {/* Vietnamese Explanation */}
            <div className="mt-3 mb-4 p-3 bg-sky-50 rounded-md border-l-4 border-sky-400">
                <p className="font-semibold text-sky-600">[Giải thích]:</p>
                <p className="text-gray-600 italic whitespace-pre-line">{item.vietnameseExplanation}</p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-600 mb-2">Examples:</h4>
              <ul className="list-disc list-inside space-y-2 pl-4">
                {item.examples.map((example, i) => (
                  <li key={i} className="text-gray-800 bg-green-50 p-3 rounded">
                    {example}
                    <p className="text-sky-600 italic text-sm mt-1">↳ {item.vietnameseExamples[i]}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GrammarView;