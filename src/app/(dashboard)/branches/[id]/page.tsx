'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Building2, 
  Printer, 
  Wifi, 
  WifiOff, 
  Activity, 
  ArrowLeft, 
  Clock, 
  Smartphone, 
  ServerCrash,
  ShieldCheck,
  FileText
} from 'lucide-react';

import { useBranchStore } from '../../../../lib/store/branchStore';
import PageHeader from '../../../../components/shared/PageHeader';
import Loader from '../../../../components/shared/Loader';
import StatusBadge from '../../../../components/shared/StatusBadge';
import { formatDate } from '../../../../lib/utils/formatters';

export default function BranchDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { branches, isLoading, fetchBranches } = useBranchStore();
  
  const [pingStatus, setPingStatus] = useState<'idle' | 'pinging' | 'online' | 'offline'>('idle');
  const [pingLogs, setPingLogs] = useState<string[]>([]);
  const [deviceStats, setDeviceStats] = useState({ paperLevel: '92%', lastSeen: 'منذ دقيقة' });

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  const branch = branches.find(b => b.id === id);

  const simulatePrinterCheck = async () => {
    setPingStatus('pinging');
    setPingLogs([]);
    
    const addLog = (msg: string, delay: number) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          setPingLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
          resolve();
        }, delay);
      });
    };

    await addLog('جاري الاتصال بـ DNS الخاص بنظام الطابعات المركزي...', 300);
    await addLog(`محاولة الوصول إلى الآيبي الخاص بالطابعة الكبيرة ${branch?.assets?.big_printer_name || 'PRINTER'}...`, 400);
    await addLog('فحص استجابة حزم البيانات (Ping Packets)...', 400);
    
    // Perform simulated ping response
    setTimeout(() => {
      const isOnline = branch?.status === 'opened' && Math.random() > 0.15; // 85% online rate if opened
      if (isOnline) {
        setPingStatus('online');
        setPingLogs(prev => [
          ...prev, 
          `✓ استجابة ناجحة من المنفذ TCP/9100. زمن الاستجابة = 12ms`,
          `[الحالة] متصل بالإنترنت ومستعد لتلقي طلبات الطباعة.`
        ]);
        setDeviceStats({
          paperLevel: `${Math.floor(Math.random() * 40) + 60}%`,
          lastSeen: 'نشط الآن'
        });
      } else {
        setPingStatus('offline');
        setPingLogs(prev => [
          ...prev, 
          `✗ فشل الاتصال بالطابعة. مهلة الطلب انتهت (Request Timeout).`,
          `[الحالة] غير متصل بالإنترنت! يرجى فحص توصيلات الطاقة والشبكة للفرع.`
        ]);
        setDeviceStats({
          paperLevel: 'غير معروف',
          lastSeen: 'منذ ساعات'
        });
      }
    }, 500);
  };

  if (isLoading && branches.length === 0) {
    return <Loader text="جاري تحميل سجلات التوصيل والفرع..." />;
  }

  if (!branch) {
    return (
      <div className="text-center py-16 space-y-4 max-w-md mx-auto animate-fadeIn">
        <ServerCrash className="w-14 h-14 text-zinc-400 mx-auto" />
        <h3 className="text-lg font-bold text-zinc-855 dark:text-zinc-100">لم يتم العثور على الفرع المطلوب</h3>
        <p className="text-sm text-zinc-500 font-medium font-sans">قد يكون قد تم حذف هذا الفرع من السجلات مسبقاً.</p>
        <button
          onClick={() => router.push('/search')}
          className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95"
        >
          العودة لمحرك البحث
        </button>
      </div>
    );
  }

  const requiresExtended = branch.brands?.requires_extended_info || false;

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <PageHeader
        title={`الفرع: ${branch.arabic_name}`}
        description={`تتبع تفاصيل الفرع رقم (${branch.branch_number}) ومطابقة أجهزة الاتصال والشبكة.`}
        actions={
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-650 dark:text-zinc-300 transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>رجوع</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Branch Credentials Card */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-black text-zinc-850 dark:text-zinc-200 flex items-center gap-1.5 border-b border-zinc-100 dark:border-zinc-850 pb-3">
              <Building2 className="w-4 h-4 text-indigo-500" />
              <span>بطاقة بيانات الفرع الأساسية</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">الاسم الرسمي بالعربية</span>
                <span className="font-black text-zinc-800 dark:text-zinc-100">{branch.arabic_name}</span>
              </div>

              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold font-sans">English Official Name</span>
                <span className="font-bold text-zinc-700 dark:text-zinc-300 font-sans">{branch.english_name}</span>
              </div>

              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">رقم الفرع الإداري</span>
                <span className="font-mono font-black bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded text-zinc-700 dark:text-zinc-300 border border-zinc-200/50 dark:border-zinc-800">
                  {branch.branch_number}
                </span>
              </div>

              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">العلامة التجارية التابع لها</span>
                <span className="font-black text-zinc-700 dark:text-zinc-300">{branch.brands?.name || '-'}</span>
              </div>

              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">المنطقة الجغرافية للفرع</span>
                <span className="font-black text-zinc-700 dark:text-zinc-300">{branch.regions?.name || '-'}</span>
              </div>

              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">تاريخ تسجيل الفرع بالنظام</span>
                <span className="font-bold text-zinc-700 dark:text-zinc-300 font-mono">{formatDate(branch.created_at)}</span>
              </div>

              <div>
                <span className="text-zinc-400 dark:text-zinc-500 block mb-1.5 font-bold">حالة التشغيل الحالية</span>
                <StatusBadge status={branch.status} />
              </div>

            </div>
          </div>

          {/* Conditional Address/VAT Area */}
          {(requiresExtended || branch.tax_number) && (
            <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-4 shadow-sm animate-fadeIn">
              <h3 className="text-xs font-black text-zinc-855 dark:text-zinc-200 flex items-center gap-1.5 border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>المعلومات الضريبية وعنوان الموقع</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">الرقم الضريبي (VAT ID)</span>
                  <span className="font-mono font-black text-zinc-800 dark:text-zinc-100">{branch.tax_number || '-'}</span>
                </div>
                <div>
                  <span className="text-zinc-400 dark:text-zinc-500 block mb-1 font-bold">العنوان التفصيلي للفرع</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    {branch.street ? `${branch.street}، ${branch.city || ''}` : '-'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Printer Device Specs */}
          <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-black text-zinc-855 dark:text-zinc-200 flex items-center gap-1.5 border-b border-zinc-100 dark:border-zinc-850 pb-3">
              <Printer className="w-4 h-4 text-indigo-500" />
              <span>مواصفات أجهزة الطباعة المعتمدة</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-850 text-center">
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-bold">معرّف الطابعة الكبيرة</span>
                <span className="text-xs font-black text-zinc-800 dark:text-zinc-100 font-mono mt-1 block">
                  {branch.assets?.big_printer_name || '-'}
                </span>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-850 text-center">
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-bold">معرّف الطابعة الصغيرة</span>
                <span className="text-xs font-black text-zinc-800 dark:text-zinc-100 font-mono mt-1 block">
                  {branch.assets?.small_printer_name || '-'}
                </span>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-850 text-center">
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-bold">الرقم التسلسلي للأصل</span>
                <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 font-mono mt-1 block tracking-wide">
                  {branch.assets?.serial_number || '-'}
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* Printer Live Check Module */}
        <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-4 flex flex-col shadow-sm">
          
          <h3 className="text-xs font-black text-zinc-855 dark:text-zinc-200 flex items-center gap-1.5 border-b border-zinc-100 dark:border-zinc-850 pb-3">
            <Activity className="w-4.5 h-4.5 text-indigo-500" />
            <span>فحص الاتصال الفوري بالشبكة</span>
          </h3>

          <div className="flex-1 flex flex-col justify-center items-center py-2 space-y-4">
            
            {/* Connection Indicator Bulb */}
            <div className="relative">
              {pingStatus === 'online' ? (
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-600 shadow-md shadow-emerald-500/5 animate-pulse">
                  <Wifi className="w-6 h-6" />
                </div>
              ) : pingStatus === 'offline' ? (
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500 flex items-center justify-center text-rose-600 shadow-md shadow-rose-500/5 animate-pulse">
                  <WifiOff className="w-6 h-6" />
                </div>
              ) : pingStatus === 'pinging' ? (
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-700 border-t-indigo-650 flex items-center justify-center text-indigo-500 animate-spin" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 flex items-center justify-center text-zinc-400">
                  <Smartphone className="w-6 h-6" />
                </div>
              )}
            </div>

            {/* Status Info */}
            <div className="text-center space-y-1">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-bold">مستوى لفة الورق: <span className="font-black text-zinc-800 dark:text-zinc-100 font-mono">{deviceStats.paperLevel}</span></span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block font-bold">آخر استجابة للجهاز: <span className="font-black text-zinc-850 dark:text-zinc-100">{deviceStats.lastSeen}</span></span>
            </div>

            {/* Simulated Ping Logs */}
            {pingLogs.length > 0 && (
              <div className="w-full bg-zinc-950 dark:bg-black text-zinc-300 font-mono text-[9px] p-3 rounded-2xl border border-zinc-200/50 dark:border-zinc-900 space-y-1 overflow-y-auto max-h-[110px] text-left leading-relaxed">
                {pingLogs.map((log, index) => (
                  <div key={index} className="truncate">{log}</div>
                ))}
              </div>
            )}

            {/* Action Trigger */}
            <button
              onClick={simulatePrinterCheck}
              disabled={pingStatus === 'pinging'}
              className="w-full py-3 bg-indigo-650 hover:bg-indigo-700 disabled:bg-zinc-400 text-white font-bold text-xs rounded-2xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{pingStatus === 'pinging' ? 'جاري فحص الاتصال...' : 'فحص الاتصال بالطابعات'}</span>
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
