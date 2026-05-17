import React from 'react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export default function Loader({ size = 'md', text = 'جاري التحميل...' }: LoaderProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-6">
      <div className="relative">
        {/* Glow effect */}
        <div className={`absolute inset-0 rounded-full bg-indigo-500 blur opacity-40 animate-pulse ${size === 'sm' ? 'w-6 h-6' : size === 'md' ? 'w-10 h-10' : 'w-16 h-16'}`} />
        
        {/* Spinner */}
        <div
          className={`${sizeClasses[size]} rounded-full border-t-indigo-500 border-r-indigo-400 border-b-transparent border-l-transparent animate-spin`}
        />
      </div>
      {text && (
        <p className="mt-4 text-zinc-500 dark:text-zinc-400 font-medium text-sm animate-pulse tracking-wide">
          {text}
        </p>
      )}
    </div>
  );
}
