'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setIsLoading(true);
    
    // Simulate brief API delay
    setTimeout(() => {
      setIsLoading(false);
      // Save dummy token to cookie/localStorage for middleware check
      if (typeof window !== 'undefined') {
        localStorage.setItem('branch_hub_auth', 'true');
        document.cookie = 'branch_hub_auth=true; path=/; max-age=86400';
      }
      router.push('/dashboard');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      <div className="text-center space-y-1">
        <h2 className="text-xl font-bold text-white">تسجيل الدخول</h2>
        <p className="text-zinc-500 text-xs">أدخل البريد الإلكتروني للمتابعة إلى لوحة التحكم</p>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl flex items-center gap-2 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-400">البريد الإلكتروني</label>
          <div className="relative">
            <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              className="w-full pr-10 pl-4 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-400">كلمة المرور</label>
          <div className="relative">
            <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              className="w-full pr-10 pl-4 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 mt-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {isLoading ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span>تسجيل الدخول للنظام</span>
            </>
          )}
        </button>

      </form>

      {/* Register Redirect */}
      <div className="text-center pt-2">
        <span className="text-zinc-500 text-xs">ليس لديك حساب؟ </span>
        <Link href="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold text-xs transition-colors">
          إنشاء حساب جديد
        </Link>
      </div>

    </div>
  );
}
