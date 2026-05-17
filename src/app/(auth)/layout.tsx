import React from 'react';
import { Compass } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center relative overflow-hidden bg-zinc-950 px-4 py-8">
      
      {/* Decorative premium glowing orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500/20 blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/10 blur-[120px] animate-pulse" />

      {/* Auth Container */}
      <div className="w-full max-w-md relative z-10 space-y-6">
        
        {/* Brand logo branding */}
        <div className="flex flex-col items-center text-center gap-2 mb-2">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-600/30 text-white animate-bounce-slow">
            <Compass className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black tracking-wider text-white">Branch Hub</h1>
          <p className="text-zinc-500 text-xs">نظام إدارة فروع التجزئة ومطابقة الاتصال الإداري</p>
        </div>

        {/* Form panel slot */}
        <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-3xl p-6 md:p-8 shadow-2xl relative">
          {children}
        </div>

      </div>

    </div>
  );
}
