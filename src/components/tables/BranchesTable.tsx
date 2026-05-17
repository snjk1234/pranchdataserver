import React, { useState } from 'react';
import { Eye, Edit2, Trash2, Power, ArrowUpDown, ChevronRight, ChevronLeft, Lock } from 'lucide-react';
import { Branch, BranchStatus } from '../../types';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';
import { useBranchStore } from '../../lib/store/branchStore';

interface BranchesTableProps {
  branches: Branch[];
  onViewDetails: (branch: Branch) => void;
  onEdit: (branch: Branch) => void;
  onToggleStatus: (id: string, currentStatus: BranchStatus) => void;
  onDelete: (id: string) => void;
}

type SortField = 'arabic_name' | 'branch_number' | 'status' | 'created_at';
type SortOrder = 'asc' | 'desc';

export default function BranchesTable({
  branches,
  onViewDetails,
  onEdit,
  onToggleStatus,
  onDelete,
}: BranchesTableProps) {
  const { isAdminMode } = useBranchStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedBranches = [...branches].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';

    if (sortField === 'arabic_name') {
      valA = a.arabic_name;
      valB = b.arabic_name;
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Handle pagination
  const totalItems = sortedBranches.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedBranches = sortedBranches.slice(startIndex, startIndex + pageSize);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleToggleClick = (id: string, arabicName: string, status: BranchStatus) => {
    if (status === 'closed') {
      // Reopen
      if (confirm(`هل تريد إعادة تنشيط الفرع "${arabicName}" وتحويل حالته إلى "مفتوح"؟`)) {
        onToggleStatus(id, status);
      }
    } else {
      // Close branch
      if (confirm(`تحذير: إغلاق الفرع "${arabicName}" سيقوم بقفل التعديل عليه بالكامل وحماية بياناته عبر RLS. هل تريد الاستمرار؟`)) {
        onToggleStatus(id, status);
      }
    }
  };

  if (branches.length === 0) {
    return <EmptyState title="لا توجد نتائج مطابقة لبحثك" description="يرجى تعديل خيارات البحث أو الفلاتر والمحاولة مرة أخرى." />;
  }

  return (
    <div className="w-full bg-white/70 dark:bg-zinc-950/60 backdrop-blur-xl border border-zinc-150/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-md">
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-zinc-100/50 dark:bg-zinc-900/30 border-b border-zinc-200/80 dark:border-zinc-800 text-[11px] font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider">
              <th className="px-6 py-4">معلومات الفرع</th>
              <th className="px-6 py-4 cursor-pointer select-none group" onClick={() => handleSort('branch_number')}>
                <div className="flex items-center gap-1 justify-start">
                  <span>رقم الفرع</span>
                  <ArrowUpDown className="w-3 h-3 opacity-45 group-hover:opacity-100 transition-opacity" />
                </div>
              </th>
              <th className="px-6 py-4">العلامة التجارية</th>
              <th className="px-6 py-4">المنطقة الجغرافية</th>
              <th className="px-6 py-4">أجهزة الطباعة المجهزة</th>
              <th className="px-6 py-4">الرقم التسلسلي للأصول</th>
              <th className="px-6 py-4 cursor-pointer select-none group" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1 justify-start">
                  <span>حالة الفرع</span>
                  <ArrowUpDown className="w-3 h-3 opacity-45 group-hover:opacity-100 transition-opacity" />
                </div>
              </th>
              <th className="px-6 py-4 text-left">العمليات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-xs">
            {paginatedBranches.map((branch) => {
              const isClosed = branch.status === 'closed';
              
              return (
                <tr
                  key={branch.id}
                  className={`transition-all duration-200 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 ${
                    isClosed 
                      ? 'bg-rose-500/[0.02] dark:bg-rose-500/[0.005] opacity-60' 
                      : ''
                  }`}
                >
                  {/* Name and English Name */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className={`font-black text-zinc-850 dark:text-zinc-100 text-[12px] ${isClosed ? 'line-through decoration-rose-500/50' : ''}`}>
                        {branch.arabic_name}
                      </span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-550 font-medium font-sans">
                        {branch.english_name}
                      </span>
                    </div>
                  </td>
                  
                  {/* Branch Number */}
                  <td className="px-6 py-4">
                    <span className="font-mono bg-zinc-100 dark:bg-zinc-900 text-zinc-650 dark:text-zinc-400 px-2 py-0.5 rounded text-[10px] border border-zinc-200/40 dark:border-zinc-800/40 font-bold">
                      {branch.branch_number}
                    </span>
                  </td>
                  
                  {/* Brand */}
                  <td className="px-6 py-4 font-bold text-zinc-650 dark:text-zinc-350">
                    {branch.brands?.name || '-'}
                  </td>
                  
                  {/* Region */}
                  <td className="px-6 py-4 font-bold text-zinc-655 dark:text-zinc-350">
                    {branch.regions?.name || '-'}
                  </td>
                  
                  {/* Dual Printers Column */}
                  <td className="px-6 py-4 font-mono text-[10px]">
                    <div className="flex flex-col">
                      <span className="font-black text-indigo-600 dark:text-indigo-400">
                        {branch.assets?.big_printer_name || '-'}
                      </span>
                      <span className="text-zinc-450 dark:text-zinc-550 text-[9px] font-bold">
                        {branch.assets?.small_printer_name || '-'}
                      </span>
                    </div>
                  </td>

                  {/* Serial Number */}
                  <td className="px-6 py-4 font-mono text-[10px] text-zinc-500 dark:text-zinc-450 font-bold">
                    {branch.assets?.serial_number || '-'}
                  </td>
                  
                  {/* Status Badge */}
                  <td className="px-6 py-4">
                    <StatusBadge status={branch.status} />
                  </td>
                  
                  {/* Actions */}
                  <td className="px-6 py-4 text-left">
                    <div className="flex items-center justify-end gap-1.5">
                      
                      {/* View Details */}
                      <button
                        onClick={() => onViewDetails(branch)}
                        className="p-2 bg-zinc-55/70 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-xl transition-all cursor-pointer hover:text-indigo-650 active:scale-95"
                        title="عرض التفاصيل الكاملة"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit (Locked if closed) */}
                      <button
                        onClick={() => !isClosed && onEdit(branch)}
                        disabled={isClosed}
                        className={`p-2 border transition-all rounded-xl ${
                          isClosed 
                            ? 'bg-zinc-100 dark:bg-zinc-900/40 text-zinc-300 dark:text-zinc-700 border-zinc-200 dark:border-zinc-850 cursor-not-allowed'
                            : 'bg-zinc-55/70 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-pointer hover:text-indigo-650 active:scale-95'
                        }`}
                        title={isClosed ? 'لا يمكن تعديل الفروع المغلقة' : 'تعديل بيانات الفرع والأصول'}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Toggle Status (Power Button) */}
                      <button
                        onClick={() => handleToggleClick(branch.id, branch.arabic_name, branch.status)}
                        className={`p-2 border transition-all rounded-xl cursor-pointer active:scale-95 ${
                          isClosed
                            ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-450 border-rose-500/20'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-450 border-emerald-500/20'
                        }`}
                        title={isClosed ? 'إعادة تنشيط وتشغيل الفرع' : 'إغلاق الفرع بالكامل'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete (RBAC: Restricted to Admins only) */}
                      <button
                        onClick={() => {
                          if (!isAdminMode) return;
                          if (confirm(`تحذير خطير: هل أنت متأكد من حذف الفرع "${branch.arabic_name}" وكافة الأصول التابعة له نهائياً من النظام؟`)) {
                            onDelete(branch.id);
                          }
                        }}
                        disabled={!isAdminMode}
                        className={`p-2 border transition-all rounded-xl ${
                          !isAdminMode
                            ? 'bg-zinc-100 dark:bg-zinc-900/40 text-zinc-300 dark:text-zinc-700 border-zinc-200/40 dark:border-zinc-850/40 cursor-not-allowed'
                            : 'bg-zinc-55/70 hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/20 dark:bg-zinc-900 dark:hover:bg-zinc-850 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-pointer active:scale-95'
                        }`}
                        title={!isAdminMode ? 'حذف الفرع مسموح للمدراء فقط' : 'حذف السجل بالكامل'}
                      >
                        {!isAdminMode ? <Lock className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-600" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>

                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="bg-zinc-50/50 dark:bg-zinc-900/10 px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-850">
          <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            عرض <span className="text-zinc-750 dark:text-zinc-350">{startIndex + 1}</span> إلى{' '}
            <span className="text-zinc-750 dark:text-zinc-350">
              {Math.min(startIndex + pageSize, totalItems)}
            </span>{' '}
            من أصل <span className="text-zinc-750 dark:text-zinc-350">{totalItems}</span> فروع
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-white dark:hover:bg-zinc-900 text-zinc-500 disabled:opacity-40 disabled:hover:bg-transparent transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 font-mono">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-white dark:hover:bg-zinc-900 text-zinc-500 disabled:opacity-40 disabled:hover:bg-transparent transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
