import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusCircle, AlertCircle, ArrowLeft, Info, HelpCircle, ShieldCheck } from 'lucide-react';
import { Brand, Region } from '../../types';
import { useBranchStore } from '../../lib/store/branchStore';

// 1. Zod Validation Schema
const branchFormSchema = z.object({
  brand_id: z.string().uuid({ message: 'الرجاء اختيار علامة تجارية صالحة' }),
  region_id: z.string().uuid({ message: 'الرجاء اختيار منطقة صالحة' }),
  arabic_name: z.string()
    .min(2, { message: 'يجب أن يكون الاسم بالعربية حرفين على الأقل' })
    .regex(/^[\u0600-\u06FF\s0-9]+$/, { message: 'الرجاء إدخال اسم عربي صحيح (أحرف عربية وأرقام فقط)' }),
  english_name: z.string()
    .min(2, { message: 'English name must be at least 2 characters' })
    .regex(/^[a-zA-Z\s0-9]+$/, { message: 'Please enter a valid English name (letters and numbers only)' }),
  status: z.enum(['pending', 'opened', 'closed']),
  
  // Conditional fields
  requires_extended_info: z.boolean(),
  tax_number: z.string().optional().nullable(),
  street: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  
  // Tech Assets fields
  big_printer_name: z.string().min(1, { message: 'اسم الطابعة الكبيرة مطلوب' }),
  small_printer_name: z.string().min(1, { message: 'اسم الطابعة الصغيرة مطلوب' }),
  serial_number: z.string().min(3, { message: 'الرقم التسلسلي مطلوب (3 خانات كحد أدنى)' }),
}).superRefine((data, ctx) => {
  // Conditional checks if requires_extended_info is true
  if (data.requires_extended_info) {
    if (!data.tax_number || data.tax_number.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'الرقم الضريبي مطلوب لهذه العلامة التجارية',
        path: ['tax_number'],
      });
    } else if (!/^\d{15}$/.test(data.tax_number.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'يجب أن يتكون الرقم الضريبي من 15 رقماً',
        path: ['tax_number'],
      });
    }

    if (!data.street || data.street.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'اسم الشارع مطلوب لهذه العلامة التجارية',
        path: ['street'],
      });
    }

    if (!data.city || data.city.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'المدينة مطلوبة لهذه العلامة التجارية',
        path: ['city'],
      });
    }
  }
});

interface BranchInputFormProps {
  brands: Brand[];
  regions: Region[];
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
}

export default function BranchInputForm({ brands, regions, onSubmit, onCancel }: BranchInputFormProps) {
  const { branches } = useBranchStore();
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [competingBranch, setCompetingBranch] = useState<string | null>(null);

  // Initialize React Hook Form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<any>({
    resolver: zodResolver(branchFormSchema),
    defaultValues: {
      brand_id: '',
      region_id: '',
      arabic_name: '',
      english_name: '',
      status: 'pending',
      requires_extended_info: false,
      tax_number: '',
      street: '',
      city: '',
      big_printer_name: '',
      small_printer_name: '',
      serial_number: '',
    }
  });

  // Watch key fields
  const watchedBrandId = watch('brand_id');
  const watchedRegionId = watch('region_id');
  const watchedEnglishName = watch('english_name');
  const watchedBigPrinter = watch('big_printer_name');

  // Find corresponding objects
  const selectedBrand = brands.find(b => b.id === watchedBrandId);
  const selectedRegion = regions.find(r => r.id === watchedRegionId);
  
  const requiresExtendedInfo = selectedBrand?.requires_extended_info || false;
  const areaCode = selectedRegion?.area_code || '';

  // Update requires_extended_info form state dynamically
  useEffect(() => {
    setValue('requires_extended_info', requiresExtendedInfo);
  }, [requiresExtendedInfo, setValue]);

  // Synchronous Printer Name Generation as user types english_name
  useEffect(() => {
    if (watchedEnglishName && watchedEnglishName.trim() !== '') {
      const clean = watchedEnglishName.replace(/\s+/g, '').toUpperCase();
      const prefix = clean.substring(0, 4);
      
      if (prefix) {
        setValue('big_printer_name', `${prefix}BIGPRIN1`);
        setValue('small_printer_name', `${prefix}SPRI`);
      } else {
        setValue('big_printer_name', '');
        setValue('small_printer_name', '');
      }
    } else {
      setValue('big_printer_name', '');
      setValue('small_printer_name', '');
    }
  }, [watchedEnglishName, setValue]);

  // Real-time Debounced Uniqueness Check for big_printer_name
  useEffect(() => {
    if (!watchedBigPrinter || watchedBigPrinter.trim() === '') {
      setCompetingBranch(null);
      return;
    }

    const timer = setTimeout(() => {
      // Search database branches for matching printer name
      const duplicate = branches.find(
        b => (b.assets?.big_printer_name || '').toUpperCase() === watchedBigPrinter.toUpperCase()
      );

      if (duplicate) {
        setCompetingBranch(duplicate.arabic_name || duplicate.english_name);
      } else {
        setCompetingBranch(null);
      }
    }, 400); // 400ms debounce delay

    return () => clearTimeout(timer);
  }, [watchedBigPrinter, branches]);

  // Form submission handler
  const onFormSubmit = async (values: any) => {
    if (competingBranch) {
      setGeneralError('لا يمكن الحفظ بسبب تكرار اسم الطابعة الكبيرة.');
      return;
    }
    
    setGeneralError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        brand_id: values.brand_id,
        region_id: values.region_id,
        arabic_name: values.arabic_name,
        english_name: values.english_name,
        tax_number: requiresExtendedInfo ? values.tax_number : null,
        street: requiresExtendedInfo ? values.street : null,
        city: requiresExtendedInfo ? values.city : null,
        status: values.status,
        big_printer_name: values.big_printer_name.toUpperCase(),
        small_printer_name: values.small_printer_name.toUpperCase(),
        serial_number: values.serial_number,
      });
    } catch (err: any) {
      setGeneralError(err.message || 'حدث خطأ غير متوقع أثناء الحفظ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6 max-w-3xl mx-auto bg-white/70 dark:bg-zinc-950/60 backdrop-blur-xl border border-zinc-150/80 dark:border-zinc-800/80 rounded-3xl p-6 md:p-8 shadow-xl shadow-zinc-200/40 dark:shadow-none animate-fadeIn transition-colors duration-300">
      
      {/* Title Header */}
      <div className="flex items-start justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div className="space-y-1">
          <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-550 flex items-center gap-2">
            <PlusCircle className="w-5.5 h-5.5 text-indigo-500 animate-pulse" />
            <span>إضافة فرع جديد ونظام أصول تقنية</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            تعبئة نموذج الإدخال الذكي مع التوليد والتحقق الفوري من قيود الطابعات والأرقام التسلسلية.
          </p>
        </div>
        <div className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold px-3 py-1 rounded-full border border-indigo-500/20 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>RLS & RPC مؤمن</span>
        </div>
      </div>

      {/* General Error Notification */}
      {generalError && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-455 rounded-2xl flex items-start gap-2.5 text-xs font-semibold animate-shake">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      {/* Main Form Fields Grid */}
      <div className="space-y-5">
        
        {/* Row 1: Arabic and English Names */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          {/* Arabic Branch Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
              <span>اسم الفرع باللغة العربية</span>
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="مثال: فرع العليا سكيتشرز"
              disabled={isSubmitting}
              {...register('arabic_name')}
              className={`w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border rounded-xl text-xs focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 ${
                errors.arabic_name ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-800'
              }`}
            />
            {errors.arabic_name && (
              <span className="text-[10px] text-rose-500 font-bold flex items-center gap-1.5 mt-0.5 animate-fadeIn">
                <AlertCircle className="w-3.5 h-3.5" /> {String(errors.arabic_name.message)}
              </span>
            )}
          </div>

          {/* English Branch Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
              <span>اسم الفرع باللغة الإنجليزية (لتوليد الطابعات تلقائياً)</span>
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Example: Olaya Skechers"
              disabled={isSubmitting}
              {...register('english_name')}
              className={`w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border rounded-xl text-xs text-left focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 font-medium ${
                errors.english_name ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-800'
              }`}
            />
            {errors.english_name && (
              <span className="text-[10px] text-rose-500 font-bold flex items-center gap-1.5 mt-0.5 animate-fadeIn">
                <AlertCircle className="w-3.5 h-3.5" /> {String(errors.english_name.message)}
              </span>
            )}
          </div>
        </div>

        {/* Row 2: Brand and Region Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
          {/* Brand */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
              العلامة التجارية <span className="text-rose-500">*</span>
            </label>
            <select
              disabled={isSubmitting}
              {...register('brand_id')}
              className={`w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border rounded-xl text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer font-semibold ${
                errors.brand_id ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <option value="">اختر علامة تجارية...</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code_range_start} - {b.code_range_end})
                </option>
              ))}
            </select>
            {errors.brand_id && (
              <span className="text-[10px] text-rose-500 font-bold flex items-center gap-1.5 mt-0.5">
                <AlertCircle className="w-3.5 h-3.5" /> {String(errors.brand_id.message)}
              </span>
            )}
          </div>

          {/* Region */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
              المنطقة والرمز الهاتفي الجغرافي <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <select
                disabled={isSubmitting}
                {...register('region_id')}
                className={`w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border rounded-xl text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer font-semibold ${
                  errors.region_id ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <option value="">اختر المنطقة الجغرافية...</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              {areaCode && (
                <div className="absolute left-3 top-2.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-indigo-500/20 font-mono">
                  رمز: {areaCode}
                </div>
              )}
            </div>
            {errors.region_id && (
              <span className="text-[10px] text-rose-500 font-bold flex items-center gap-1.5 mt-0.5">
                <AlertCircle className="w-3.5 h-3.5" /> {String(errors.region_id.message)}
              </span>
            )}
          </div>
        </div>

        {/* Row 3: Conditional Rendering for Extended Info */}
        {requiresExtendedInfo && (
          <div className="p-5 bg-amber-500/[0.04] dark:bg-amber-500/[0.01] border border-amber-500/10 dark:border-amber-500/5 rounded-2xl space-y-4 animate-slideDown">
            <div className="flex items-center gap-2 text-xs font-black text-amber-600 dark:text-amber-400">
              <Info className="w-4.5 h-4.5" />
              <span>معلومات إضافية مطلوبة (مستند للعلامة التجارية)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tax Number */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400">الرقم الضريبي (15 رقماً)</label>
                <input
                  type="text"
                  placeholder="310XXXXXXXXXXXX"
                  disabled={isSubmitting}
                  {...register('tax_number')}
                  className={`w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border rounded-xl text-xs font-mono focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-zinc-400 text-zinc-800 dark:text-zinc-100 ${
                    errors.tax_number ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-850'
                  }`}
                />
                {errors.tax_number && (
                  <span className="text-[9px] text-rose-500 font-bold mt-0.5">{String(errors.tax_number.message)}</span>
                )}
              </div>

              {/* Street */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400">اسم الشارع</label>
                <input
                  type="text"
                  placeholder="شارع الأمير محمد بن عبدالعزيز"
                  disabled={isSubmitting}
                  {...register('street')}
                  className={`w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border rounded-xl text-xs focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-zinc-400 text-zinc-800 dark:text-zinc-100 ${
                    errors.street ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-850'
                  }`}
                />
                {errors.street && (
                  <span className="text-[9px] text-rose-500 font-bold mt-0.5">{String(errors.street.message)}</span>
                )}
              </div>

              {/* City */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400">المدينة</label>
                <input
                  type="text"
                  placeholder="مثال: الرياض"
                  disabled={isSubmitting}
                  {...register('city')}
                  className={`w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border rounded-xl text-xs focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-zinc-400 text-zinc-800 dark:text-zinc-100 ${
                    errors.city ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-850'
                  }`}
                />
                {errors.city && (
                  <span className="text-[9px] text-rose-500 font-bold mt-0.5">{String(errors.city.message)}</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Row 4: Tech Assets Section */}
        <div className="pt-4.5 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-500 dark:text-indigo-400">
            <HelpCircle className="w-4 h-4" />
            <span>نظام توليد الأصول التلقائي (يتم إنشاؤه تزامناً مع كتابة الاسم بالإنجليزي)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
            {/* Big Printer Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                اسم الطابعة الكبيرة (سجل فريد)
              </label>
              <input
                type="text"
                readOnly
                placeholder="تولد تلقائياً..."
                {...register('big_printer_name')}
                className={`w-full px-4 py-3 bg-zinc-100/70 dark:bg-zinc-900/60 border rounded-xl text-xs font-mono font-black text-center text-indigo-650 dark:text-indigo-400 cursor-not-allowed ${
                  competingBranch ? 'border-rose-500 focus:ring-rose-500/10 text-rose-600 dark:text-rose-455 bg-rose-500/[0.02]' : 'border-zinc-200 dark:border-zinc-800'
                }`}
              />
              {competingBranch ? (
                <span className="text-[9px] text-rose-500 font-bold flex items-center gap-1 mt-0.5 animate-fadeIn">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>مكرر! مستخدم في فرع: ({competingBranch})</span>
                </span>
              ) : errors.big_printer_name ? (
                <span className="text-[10px] text-rose-500 font-bold mt-0.5">{String(errors.big_printer_name.message)}</span>
              ) : (
                <span className="text-[9.5px] text-zinc-400 dark:text-zinc-550">يتكون من أول 4 حروف مدمجاً مع BIGPRIN1</span>
              )}
            </div>

            {/* Small Printer Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                اسم الطابعة الصغيرة
              </label>
              <input
                type="text"
                readOnly
                placeholder="تولد تلقائياً..."
                {...register('small_printer_name')}
                className="w-full px-4 py-3 bg-zinc-100/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-mono font-black text-center text-indigo-650 dark:text-indigo-400 cursor-not-allowed"
              />
              <span className="text-[9.5px] text-zinc-400 dark:text-zinc-550">يتكون من أول 4 حروف مدمجاً مع SPRI</span>
            </div>

            {/* Serial Number */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                الرقم التسلسلي للأصول التقنية <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="مثال: SN-SKECH-58742"
                disabled={isSubmitting}
                {...register('serial_number')}
                className={`w-full px-4 py-3 bg-zinc-50/50 dark:bg-zinc-900/30 border rounded-xl text-xs font-mono font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 ${
                  errors.serial_number ? 'border-rose-500 focus:ring-rose-500/10' : 'border-zinc-200 dark:border-zinc-800'
                }`}
              />
              {errors.serial_number && (
                <span className="text-[10px] text-rose-500 font-bold mt-0.5">{String(errors.serial_number.message)}</span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-5 border-t border-zinc-100 dark:border-zinc-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-3 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-350 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>رجوع للقائمة</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting || !!competingBranch}
          className={`px-6 py-3 text-white rounded-2xl text-xs font-bold shadow-lg shadow-indigo-500/10 transition-all cursor-pointer flex items-center gap-1.5 ${
            !!competingBranch
              ? 'bg-zinc-300 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-550 cursor-not-allowed shadow-none'
              : 'bg-indigo-650 hover:bg-indigo-700 hover:shadow-indigo-500/20 active:scale-95'
          }`}
        >
          {isSubmitting ? 'جاري تنفيذ المعاملة RPC...' : 'إرسال المعاملة وحفظ الفرع'}
        </button>
      </div>

    </form>
  );
}
