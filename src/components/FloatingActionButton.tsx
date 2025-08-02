import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';

interface FloatingActionButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  className?: string;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  icon: Icon,
  onClick,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      className={`
        fixed bottom-6 right-6 z-40
        w-14 h-14 bg-blue-600 hover:bg-blue-700
        text-white rounded-full shadow-lg hover:shadow-xl
        flex items-center justify-center
        transition-all duration-200 transform hover:scale-105
        focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-50
        ${className}
      `}
    >
      <Icon className="w-6 h-6" />
    </button>
  );
};