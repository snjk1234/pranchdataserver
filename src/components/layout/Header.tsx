import React from 'react';
import { Bell, Menu, User } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-3.5 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 shadow-none">
      
      {/* Mobile nav open toggle */}
      <button
        onClick={onMenuClick}
        className="p-2 lg:hidden border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer transition-all interactive-action"
      >
        <Menu className="w-4 h-4" />
      </button>

      {/* Greeting banner */}
      <div className="hidden sm:flex items-center gap-2 text-xs">
        <span className="font-bold text-zinc-800 dark:text-zinc-200">
          لوحة تحكم الفروع والاتصال الإداري
        </span>
      </div>

      {/* Profile & Notifications */}
      <div className="flex items-center gap-3 mr-auto lg:mr-0">
        
        {/* Notifications Mock - Simple Indicator Dot */}
        <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg transition-all cursor-pointer relative interactive-action border border-zinc-200/60 dark:border-zinc-800/40">
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
          <Bell className="w-4 h-4" />
        </button>

        {/* Profile Details - Minimal Style */}
        <div className="flex items-center gap-2.5 border-r border-zinc-200 dark:border-zinc-800/60 pr-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-650 dark:text-zinc-300">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:flex flex-col text-right text-xs">
            <span className="font-bold text-zinc-700 dark:text-zinc-250">المدير العام</span>
            <span className="text-[10px] text-zinc-400 font-mono">admin@branch.com</span>
          </div>
        </div>

      </div>

    </header>
  );
}
