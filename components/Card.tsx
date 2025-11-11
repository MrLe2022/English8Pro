
import React from 'react';

interface CardProps {
  title: string;
  description: string;
  vietnameseDescription: string;
  imageUrl?: string;
  onClick: () => void;
}

const Card: React.FC<CardProps> = ({ title, description, vietnameseDescription, imageUrl, onClick }) => {
  return (
    <div 
      className="bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 transform group"
      onClick={onClick}
    >
      {imageUrl && (
        <div className="w-full h-48 overflow-hidden">
          <img className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" src={imageUrl} alt={title} />
        </div>
      )}
      <div className="p-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
        <p className="text-sky-600 italic mt-2">{vietnameseDescription}</p>
      </div>
    </div>
  );
};

export default Card;