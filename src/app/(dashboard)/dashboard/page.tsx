'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  CheckCircle2, 
  XCircle, 
  Bookmark, 
  FileSpreadsheet, 
  Plus, 
  TrendingUp, 
  Clock,
  ChevronLeft,
  AlertCircle
} from 'lucide-react';

import { useBranchStore } from '../../../lib/store/branchStore';
import { exportBranchesToExcel } from '../../../lib/utils/excelExport';
import PageHeader from '../../../components/shared/PageHeader';
import Loader from '../../../components/shared/Loader';
import StatusBadge from '../../../components/shared/StatusBadge';
import BranchesByBrandChart from '../../../components/charts/BranchesByBrandChart';
import BranchesByRegionChart from '../../../components/charts/BranchesByRegionChart';
import BranchDetailsDialog from '../../../components/dialogs/BranchDetailsDialog';
import { Branch } from '../../../types';

export default function DashboardPage() {
  const {
    branches,
    isLoading,
    getStats,
    fetchBranches,
    fetchBrands,
    fetchRegions
  } = useBranchStore();

  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Initialize DB stats
  useEffect(() => {
    fetchBrands();
    fetchRegions();
    fetchBranches();
  }, [fetchBranches, fetchBrands, fetchRegions]);

  const stats = getStats();

  const handleExport = () => {
    exportBranchesToExcel(branches);
  };

  const handleViewDetails = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsDetailsOpen(true);
  };

  // Count pending review branches
  const pendingBranchesCount = branches.filter(b => b.status === 'pending').length;

  if (isLoading && branches.length === 0) {
    return <Loader text="جاري تحميل إحصائيات الفروع المتكاملة..." />;
  }

  // Modern, high-end metric items representing our new enums
  const metrics = [
    {
      title: 'إجمالي الفروع المسجلة',
      value: stats.totalBranches,
      icon: <Building2 className="w-4.5 h-4.5 text-zinc-600 dark:text-zinc-400" />,
      bgClass: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300',
    },
    {
      title: 'المفتوحة والنشطة',
      value: stats.activeBranches,
      icon: <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />,
      bgClass: 'bg-emerald-500/5 border-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'معلقة (تحت المراجعة)',
      value: pendingBranchesCount,
      icon: <AlertCircle className="w-4.5 h-4.5 text-amber-600 dark:text-amber-400" />,
      bgClass: 'bg-amber-500/5 border-amber-500/10 text-amber-655 dark:text-amber-400',
    },
    {
      title: 'المغلقة (إيقاف تشغيل)',
      value: stats.closedBranches,
      icon: <XCircle className="w-4.5 h-4.5 text-rose-600 dark:text-rose-450" />,
      bgClass: 'bg-rose-500/5 border-rose-500/10 text-rose-600 dark:text-rose-450',
    },
    {
      title: 'العلامات التجارية المعتمدة',
      value: stats.totalBrands,
      icon: <Bookmark className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />,
      bgClass: 'bg-indigo-500/5 border-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    },
  ];

  // Pick up to 5 most recently created branches
  const recentBranches = [...branches]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Actions */}
      <PageHeader
        title="لوحة إحصائيات النظام الشامل"
        description="نظرة عامة على حالة الفروع النشطة وتوزيع الأجهزة بناءً على العلامة والمنطقة الإدارية."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-4.5 py-3 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200 rounded-2xl text-xs font-bold transition-all cursor-pointer border border-zinc-200 dark:border-zinc-800 shadow-sm active:scale-98"
            >
              <FileSpreadsheet className="w-4 h-4 text-indigo-500" />
              <span>تصدير ملف Excel</span>
            </button>

            <Link
              href="/input"
              className="flex items-center gap-1.5 px-4.5 py-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 active:scale-98"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة فرع جديد</span>
            </Link>
          </div>
        }
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-2xl p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500">{m.title}</span>
              <div className={`p-2 rounded-xl border ${m.bgClass} shadow-none`}>{m.icon}</div>
            </div>
            
            <div className="flex items-baseline gap-1 relative z-10">
              <span className="text-2xl font-black text-zinc-800 dark:text-white tracking-tight font-mono">{m.value}</span>
              <span className="text-[10px] text-zinc-450 dark:text-zinc-500 font-bold mr-1">سجل</span>
            </div>

          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Brand Distribution Chart */}
        <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
            <h3 className="text-xs font-black text-zinc-850 dark:text-zinc-200 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <span>توزيع الفروع حسب العلامة التجارية</span>
            </h3>
          </div>
          <BranchesByBrandChart data={stats.branchesByBrand} />
        </div>

        {/* Region Distribution Chart */}
        <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
            <h3 className="text-xs font-black text-zinc-850 dark:text-zinc-200 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              <span>توزيع الفروع حسب المنطقة الإدارية</span>
            </h3>
          </div>
          <BranchesByRegionChart data={stats.branchesByRegion} />
        </div>

      </div>

      {/* Recent Branches Log Panel */}
      <div className="bg-white/70 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 rounded-3xl p-5 space-y-3 shadow-sm">
        
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-850">
          <h3 className="text-xs font-black text-zinc-850 dark:text-zinc-200 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-500 animate-spin-slow" />
            <span>آخر الفروع المضافة حديثاً للمنظومة</span>
          </h3>
          <Link href="/search" className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-indigo-650 font-bold transition-all">
            <span>عرض محرك البحث والمطابقة</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentBranches.length === 0 ? (
          <div className="text-center py-6 text-zinc-400 text-xs font-semibold">
            لا توجد فروع مسجلة بعد في النظام الحالي.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-850">
            {recentBranches.map((b) => (
              <div 
                key={b.id} 
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-3 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 px-2 rounded-xl transition-all duration-150 cursor-pointer group"
                onClick={() => handleViewDetails(b)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 flex items-center justify-center text-[10px] font-black font-mono text-zinc-650 dark:text-zinc-450 shrink-0">
                    {b.brands?.name.substring(0, 3).toUpperCase() || '-'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors">{b.arabic_name}</h4>
                    <span className="text-[10px] text-zinc-400 font-mono font-bold mt-0.5 block">الرقم الإداري: {b.branch_number}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6 self-stretch sm:self-auto justify-between">
                  
                  <div className="text-right text-[10px]">
                    <span className="text-zinc-400 dark:text-zinc-500 block mb-0.5 font-bold">المنطقة الجغرافية</span>
                    <span className="font-bold text-zinc-750 dark:text-zinc-350">{b.regions?.name || '-'}</span>
                  </div>

                  <div className="text-right text-[10px]">
                    <span className="text-zinc-400 dark:text-zinc-500 block mb-0.5 font-bold">طابعة الفرع الكبيرة</span>
                    <span className="font-black text-indigo-650 dark:text-indigo-400 font-mono">{b.assets?.big_printer_name || '-'}</span>
                  </div>

                  <StatusBadge status={b.status} />
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Details View Dialog */}
      <BranchDetailsDialog
        branch={selectedBranch}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />

    </div>
  );
}
