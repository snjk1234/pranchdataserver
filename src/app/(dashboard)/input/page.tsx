'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useBranchStore } from '../../../lib/store/branchStore';
import PageHeader from '../../../components/shared/PageHeader';
import Loader from '../../../components/shared/Loader';
import BranchInputForm from '../../../components/forms/BranchInputForm';

export default function InputPage() {
  const router = useRouter();
  const {
    brands,
    regions,
    isLoading,
    fetchBrands,
    fetchRegions,
    addBranch,
  } = useBranchStore();

  const [isSuccess, setIsSuccess] = useState(false);

  // Fetch options on mount
  useEffect(() => {
    fetchBrands();
    fetchRegions();
  }, [fetchBrands, fetchRegions]);

  const handleSubmit = async (formData: any) => {
    // Calls atomic transaction save
    await addBranch(formData);
    
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      router.push('/search');
    }, 1500);
  };

  const handleCancel = () => {
    router.push('/search');
  };

  const loadingOptions = isLoading && (brands.length === 0 || regions.length === 0);

  if (loadingOptions) {
    return <Loader text="جاري تحميل خيارات التهيئة المتوفرة..." />;
  }

  return (
    <div className="space-y-6">
      
      <PageHeader 
        title="إضافة فرع جديد ونظام أصول تقنية" 
        description="تسجيل الفروع وتوليد أرقام الاتصال وقنوات الطباعة تلقائياً بناءً على الموقع والتصنيف." 
      />

      {isSuccess ? (
        <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450 rounded-3xl text-center max-w-xl mx-auto space-y-3 animate-fadeIn shadow-lg shadow-emerald-500/[0.02]">
          <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto text-xl font-bold animate-bounce shadow-md shadow-emerald-500/20">
            ✓
          </div>
          <h3 className="text-base font-black">تم تنفيذ العملية وحفظ الفرع بنجاح!</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">جاري توجيهك الآن إلى لوحة التحكم ومطابقة البيانات...</p>
        </div>
      ) : (
        <BranchInputForm
          brands={brands}
          regions={regions}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

    </div>
  );
}
