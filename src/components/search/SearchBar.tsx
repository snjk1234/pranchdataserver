import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { Region } from '../../types';

interface SearchBarProps {
  query: string;
  setQuery: (val: string) => void;
  selectedRegion: string;
  setSelectedRegion: (val: string) => void;
  selectedStatus: string;
  setSelectedStatus: (val: string) => void;
  regions: Region[];
  onReset: () => void;
  isResetVisible: boolean;
}

export default function SearchBar({
  query,
  setQuery,
  selectedRegion,
  setSelectedRegion,
  selectedStatus,
  setSelectedStatus,
  regions,
  onReset,
  isResetVisible,
}: SearchBarProps) {
  return (
    <div className="w-full bg-white/50 dark:bg-zinc-950/40 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-2xl p-4 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-3">
        
        {/* Live Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="بحث باسم الفرع (عربي/إنجليزي)، رقمه الإداري، الرقم التسلسلي، أو معرّف الطابعة الكبيرة..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-550 dark:focus:border-indigo-500 transition-all text-zinc-800 dark:text-zinc-150 placeholder:text-zinc-400"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Region Filter */}
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3.5 py-2.5 bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-650 dark:text-zinc-350 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all cursor-pointer min-w-[130px]"
          >
            <option value="">جميع المناطق الجغرافية</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3.5 py-2.5 bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-650 dark:text-zinc-350 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all cursor-pointer min-w-[120px]"
          >
            <option value="">جميع حالات الفروع</option>
            <option value="pending">معلق (تحت المراجعة)</option>
            <option value="opened">مفتوح (نشط)</option>
            <option value="closed">مغلق (إيقاف تشغيل)</option>
          </select>

          {/* Reset Action */}
          {isResetVisible && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-bold transition-all cursor-pointer border border-rose-500/20"
              title="إعادة تعيين البحث والتصنيفات"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
          )}

        </div>
      </div>
    </div>
  );
}
