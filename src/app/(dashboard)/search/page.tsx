'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useBranchStore } from '../../../lib/store/branchStore';
import PageHeader from '../../../components/shared/PageHeader';
import Loader from '../../../components/shared/Loader';
import SearchBar from '../../../components/search/SearchBar';
import BranchesTable from '../../../components/tables/BranchesTable';
import BranchDetailsDialog from '../../../components/dialogs/BranchDetailsDialog';
import BranchEditForm from '../../../components/forms/BranchEditForm';
import { Branch } from '../../../types';
import { ShieldCheck, ShieldAlert, Layers } from 'lucide-react';

export default function SearchPage() {
  const {
    branches,
    brands,
    regions,
    isLoading,
    isAdminMode,
    toggleAdminMode,
    fetchBranches,
    fetchBrands,
    fetchRegions,
    updateBranch,
    deleteBranch,
  } = useBranchStore();

  // Load database seeds on mount
  useEffect(() => {
    fetchBrands();
    fetchRegions();
    fetchBranches();
  }, [fetchBranches, fetchBrands, fetchRegions]);

  // Search filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('ALL'); // ALL represent "الكل" tab
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Edit and View states
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [viewingBranch, setViewingBranch] = useState<Branch | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Filter branches dynamically with complete relational structure
  const filteredBranches = useMemo(() => {
    return branches.filter((branch) => {
      // 1. Text Query matches name (AR/EN), branch number, printer name, or serial number
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery = 
        !q ||
        branch.arabic_name.toLowerCase().includes(q) ||
        branch.english_name.toLowerCase().includes(q) ||
        String(branch.branch_number).includes(q) ||
        (branch.assets?.big_printer_name || '').toLowerCase().includes(q) ||
        (branch.assets?.small_printer_name || '').toLowerCase().includes(q) ||
        (branch.assets?.serial_number || '').toLowerCase().includes(q);

      // 2. Brand Filter (Tabs selection)
      const matchesBrand = selectedBrandId === 'ALL' || branch.brand_id === selectedBrandId;

      // 3. Region Filter
      const matchesRegion = !selectedRegionId || branch.region_id === selectedRegionId;

      // 4. Status Filter
      const matchesStatus = !selectedStatus || branch.status === selectedStatus;

      return matchesQuery && matchesBrand && matchesRegion && matchesStatus;
    });
  }, [branches, searchQuery, selectedBrandId, selectedRegionId, selectedStatus]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedBrandId('ALL');
    setSelectedRegionId('');
    setSelectedStatus('');
  };

  const handleViewDetails = (branch: Branch) => {
    setViewingBranch(branch);
    setIsDetailsOpen(true);
  };

  const handleEditInit = (branch: Branch) => {
    setEditingBranch(branch);
  };

  const handleEditSubmit = async (id: string, updates: any) => {
    const result = await updateBranch(id, updates);
    if (result || !isLoading) {
      setEditingBranch(null);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: any) => {
    const newStatus = currentStatus === 'closed' ? 'opened' : 'closed';
    await updateBranch(id, { status: newStatus });
  };

  const handleDelete = async (id: string) => {
    await deleteBranch(id);
  };

  const isDataLoading = isLoading && branches.length === 0;

  return (
    <div className="space-y-6">
      
      {editingBranch ? (
        // Inline Edit Mode
        <div className="space-y-6 animate-fadeIn">
          <PageHeader 
            title={`تعديل الفرع: ${editingBranch.arabic_name}`} 
            description="الرجاء تعديل الأصول وبيانات الفرع وحفظ التحديثات المعتمدة." 
          />
          <BranchEditForm
            branch={editingBranch}
            brands={brands}
            regions={regions}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingBranch(null)}
          />
        </div>
      ) : (
        // Standard Search view with Top Tabs
        <div className="space-y-6 animate-fadeIn">
          
          {/* Header area with custom RBAC simulated toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <PageHeader
              title="محرك البحث والمطابقة للأصول الفنية"
              description="تصفية تفاعلية للفروع، مراقبة الطابعات المرتبطة لحظياً، وإدارة الصلاحيات."
            />
            
            {/* RBAC Role Selector Switcher */}
            <div className="flex items-center gap-3 self-start md:self-center bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 p-2 rounded-2xl">
              <span className="text-[10px] font-black text-zinc-500 dark:text-zinc-400">محاكاة الصلاحيات:</span>
              <button
                onClick={toggleAdminMode}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                  isAdminMode 
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>مسؤول (Admin)</span>
              </button>
              <button
                onClick={toggleAdminMode}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                  !isAdminMode 
                    ? 'bg-indigo-650 text-white shadow-md shadow-indigo-500/10' 
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>فني (Technician)</span>
              </button>
            </div>
          </div>

          {/* Dynamic Brands Pill Tabs Layout */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-450 dark:text-zinc-500 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              <span>تصفية سريعة حسب العلامات التجارية (Brand Tabs)</span>
            </label>
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-zinc-100/50 dark:bg-zinc-900/20 border border-zinc-200/50 dark:border-zinc-800/30 rounded-2xl overflow-x-auto scrollbar-none">
              {/* "ALL" Tab */}
              <button
                onClick={() => setSelectedBrandId('ALL')}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer duration-200 ${
                  selectedBrandId === 'ALL'
                    ? 'bg-indigo-650 text-white shadow-md shadow-indigo-600/10 scale-102 font-black'
                    : 'text-zinc-600 hover:bg-zinc-200/40 dark:text-zinc-400 dark:hover:bg-zinc-800/40'
                }`}
              >
                جميع العلامات التجارية ({branches.length})
              </button>

              {/* Individual Brand Tabs */}
              {brands.map((brand) => {
                const count = branches.filter((b) => b.brand_id === brand.id).length;
                const isActive = selectedBrandId === brand.id;
                
                return (
                  <button
                    key={brand.id}
                    onClick={() => setSelectedBrandId(brand.id)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer duration-200 flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-indigo-650 text-white shadow-md shadow-indigo-600/10 scale-102 font-black'
                        : 'text-zinc-600 hover:bg-zinc-200/40 dark:text-zinc-400 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <span>{brand.name}</span>
                    <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-550'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filters Bar (Search, Region, Status) */}
          <SearchBar
            query={searchQuery}
            setQuery={setSearchQuery}
            selectedRegion={selectedRegionId}
            setSelectedRegion={setSelectedRegionId}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            regions={regions}
            onReset={handleResetFilters}
            isResetVisible={searchQuery !== '' || selectedBrandId !== 'ALL' || selectedRegionId !== '' || selectedStatus !== ''}
          />

          {/* Results Grid Table */}
          {isDataLoading ? (
            <Loader text="جاري تحميل وتصفية الفروع والأصول الفنية..." />
          ) : (
            <BranchesTable
              branches={filteredBranches}
              onViewDetails={handleViewDetails}
              onEdit={handleEditInit}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
            />
          )}

          {/* Popup Details Dialog */}
          <BranchDetailsDialog
            branch={viewingBranch}
            isOpen={isDetailsOpen}
            onClose={() => setIsDetailsOpen(false)}
          />

        </div>
      )}

    </div>
  );
}
