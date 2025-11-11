import React from 'react';

interface HeaderProps {
    onHomeClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHomeClick }) => {
  const avatarUrl = 'https://i.ibb.co/9gA9L9d/avatar.jpg';
  
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div 
            className="flex items-center space-x-3 cursor-pointer"
            onClick={onHomeClick}
          >
            <img 
              src={avatarUrl} 
              alt="App Avatar" 
              className="h-12 w-12 rounded-full object-cover border-2 border-indigo-500 shadow-md" 
            />
            <h1 className="text-2xl font-extrabold text-gray-800 hidden sm:block">
                English Fun <span className="text-indigo-600">Grade 8</span>
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;