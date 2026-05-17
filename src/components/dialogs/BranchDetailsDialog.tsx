import React from 'react';
import { X, Calendar, Hash, Tag, MapPin, Printer, ShieldCheck, Power, FileText } from 'lucide-react';
import { Branch } from '../../types';
import { formatDate } from '../../lib/utils/formatters';
import StatusBadge from '../shared/StatusBadge';

interface BranchDetailsDialogProps {
  branch: Branch | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BranchDetailsDialog({ branch, isOpen, onClose }: BranchDetailsDialogProps) {
  if (!isOpen || !branch) return null;

  const requiresExtended = branch.brands?.requires_extended_info || false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      {/* Background click handler */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl z-10 animate-zoomIn">
        
        {/* Header decoration */}
        <div className="h-2 bg-gradient-to-r from-indigo-650 via-indigo-500 to-indigo-700" />
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="text-lg font-black text-zinc-900 dark:text-white flex items-center gap-2">
              <span>بطاقة الأصول التقنية للفرع</span>
              <StatusBadge status={branch.status} />
            </h2>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-semibold font-sans mt-0.5">{branch.english_name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 rounded-full transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          
          {/* Main Info Header Grid */}
          <div className="bg-zinc-50/50 dark:bg-zinc-900/30 p-4 border border-zinc-100 dark:border-zinc-850 rounded-2xl">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 mb-2">الاسم الرسمي</h3>
            <p className="text-sm font-black text-zinc-850 dark:text-zinc-50">{branch.arabic_name}</p>
          </div>

          {/* Detail Item Grid */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Branch Number */}
            <div className="p-3.5 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-2xl border border-zinc-100/50 dark:border-zinc-850">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 mb-1">
                <Hash className="w-4 h-4" />
                <span className="text-[10px] font-bold">رقم الفرع الإداري</span>
              </div>
              <span className="text-xs font-black font-mono text-zinc-800 dark:text-zinc-100 bg-zinc-150/40 dark:bg-zinc-850 px-2 py-0.5 rounded border border-zinc-200/50 dark:border-zinc-800">
                {branch.branch_number}
              </span>
            </div>

            {/* Brand */}
            <div className="p-3.5 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-2xl border border-zinc-100/50 dark:border-zinc-850">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 mb-1">
                <Tag className="w-4 h-4" />
                <span className="text-[10px] font-bold">العلامة التجارية</span>
              </div>
              <span className="text-xs font-black text-zinc-800 dark:text-zinc-100">{branch.brands?.name || 'غير معروف'}</span>
            </div>

            {/* Region */}
            <div className="p-3.5 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-2xl border border-zinc-100/50 dark:border-zinc-850">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 mb-1">
                <MapPin className="w-4 h-4" />
                <span className="text-[10px] font-bold">المنطقة الجغرافية</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-zinc-800 dark:text-zinc-100">{branch.regions?.name || 'غير معروف'}</span>
                <span className="text-[9px] text-zinc-400 font-mono">({branch.regions?.area_code})</span>
              </div>
            </div>

            {/* Serial Number */}
            <div className="p-3.5 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-2xl border border-zinc-100/50 dark:border-zinc-850">
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] font-bold">الرقم التسلسلي</span>
              </div>
              <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400 tracking-wider">
                {branch.assets?.serial_number || '-'}
              </span>
            </div>

          </div>

          {/* Dual Printers Section */}
          <div className="p-4 bg-indigo-500/[0.03] dark:bg-indigo-500/[0.005] border border-indigo-500/10 dark:border-indigo-500/5 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              <Printer className="w-4.5 h-4.5" />
              <span>معرّفات الطابعات الفنية (Printer Assets)</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 block mb-0.5">الطابعة الكبيرة</span>
                <span className="text-xs font-black font-mono text-zinc-800 dark:text-zinc-100">
                  {branch.assets?.big_printer_name || '-'}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 block mb-0.5">الطابعة الصغيرة</span>
                <span className="text-xs font-black font-mono text-zinc-800 dark:text-zinc-100">
                  {branch.assets?.small_printer_name || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Conditional Address and Tax Info */}
          {(requiresExtended || branch.tax_number) && (
            <div className="p-4 bg-amber-500/[0.03] dark:bg-amber-500/[0.005] border border-amber-500/10 dark:border-amber-500/5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase">
                <FileText className="w-4.5 h-4.5" />
                <span>البيانات الضريبية والعنوان الممتد</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                <div>
                  <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 block mb-0.5">الرقم الضريبي (VAT)</span>
                  <span className="font-mono font-black text-zinc-800 dark:text-zinc-100">{branch.tax_number || '-'}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 block mb-0.5">العنوان بالتفصيل</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    {branch.street ? `${branch.street}، ${branch.city || ''}` : '-'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="p-4 bg-zinc-50/30 dark:bg-zinc-900/10 rounded-2xl border border-zinc-100/30 dark:border-zinc-800/30 text-[10px] space-y-2">
            <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1 font-semibold"><Calendar className="w-3.5 h-3.5" /> تاريخ الإنشاء:</span>
              <span className="font-black font-mono">{formatDate(branch.created_at)}</span>
            </div>
            <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1 font-semibold"><Calendar className="w-3.5 h-3.5" /> آخر تحديث للسجل:</span>
              <span className="font-black font-mono">{formatDate(branch.updated_at)}</span>
            </div>
            {branch.closed_at && (
              <div className="flex justify-between items-center text-rose-500 dark:text-rose-400 pt-1.5 border-t border-zinc-150 dark:border-zinc-800/50">
                <span className="flex items-center gap-1 font-black"><Power className="w-3.5 h-3.5 animate-pulse" /> تاريخ الإغلاق والأرشفة:</span>
                <span className="font-black font-mono">{formatDate(branch.closed_at)}</span>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="bg-zinc-50 dark:bg-zinc-900/30 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/10 active:scale-95"
          >
            إغلاق بطاقة البيانات
          </button>
        </div>

      </div>
    </div>
  );
}
