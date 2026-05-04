-- =====================================================
-- Migration: إنشاء جدول بيانات السيرفرات واليوزرات
-- آمن للتشغيل المتكرر (Idempotent)
-- =====================================================

-- 1. إنشاء الجدول إن لم يكن موجوداً
CREATE TABLE IF NOT EXISTS public.بيانات_سيرفر (
    id BIGSERIAL PRIMARY KEY,
    رقم_الفرع TEXT UNIQUE NOT NULL,
    اسم_الفرع_ar TEXT NOT NULL,
    اسم_الفرع_en TEXT NOT NULL,
    اسم_اليوزر TEXT NOT NULL,
    Passe TEXT NOT NULL,
    تاريخ_الانشاء TIMESTAMPTZ DEFAULT NOW(),
    حالة_اليوزر TEXT NOT NULL DEFAULT 'الافتتاح قريبا'
);

-- 2. إضافة قيد إن لم يكن موجوداً
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'check_حالة_اليوزر'
    ) THEN
        ALTER TABLE public.بيانات_سيرفر 
        ADD CONSTRAINT check_حالة_اليوزر 
        CHECK (حالة_اليوزر IN ('الافتتاح قريبا', 'يعمل', 'مغلق مؤقتا', 'مغلق نهائياً'));
    END IF;
END $$;

-- 3. إنشاء الفهارس إن لم تكن موجودة
CREATE INDEX IF NOT EXISTS idx_رقم_الفرع ON public.بيانات_سيرفر(رقم_الفرع);
CREATE INDEX IF NOT EXISTS idx_حالة_اليوزر ON public.بيانات_سيرفر(حالة_اليوزر);

-- 4. تفعيل سياسات الأمان
ALTER TABLE public.بيانات_سيرفر ENABLE ROW LEVEL SECURITY;

-- 5. سياسات RLS إن لم تكن موجودة
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'all_can_read' AND tablename = 'بيانات_سيرفر'
    ) THEN
        CREATE POLICY "all_can_read" ON public.بيانات_سيرفر 
            FOR SELECT TO authenticated USING (true);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'all_can_insert' AND tablename = 'بيانات_سيرفر'
    ) THEN
        CREATE POLICY "all_can_insert" ON public.بيانات_سيرفر 
            FOR INSERT TO authenticated WITH CHECK (true);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'all_can_update' AND tablename = 'بيانات_سيرفر'
    ) THEN
        CREATE POLICY "all_can_update" ON public.بيانات_سيرفر 
            FOR UPDATE TO authenticated USING (true);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'all_can_delete' AND tablename = 'بيانات_سيرفر'
    ) THEN
        CREATE POLICY "all_can_delete" ON public.بيانات_سيرفر 
            FOR DELETE TO authenticated USING (true);
    END IF;
END $$;

-- 6. حذف وإدخال البيانات التجريبية (للتحديث)
DELETE FROM public.بيانات_سيرفر WHERE true;

INSERT INTO public.بيانات_سيرفر (رقم_الفرع, اسم_الفرع_ar, اسم_الفرع_en, اسم_اليوزر, Passe, حالة_اليوزر) VALUES
('BR001', 'الرياض', 'RIYADH', 'admin_riyadh', 'Riya@2024#Admin', 'يعمل'),
('BR002', 'جدة', 'JEDDAH', 'admin_jeddah', 'Jedd@h$2024Pass', 'يعمل'),
('BR003', 'الدمام', 'DAMMAM', 'admin_dammam', 'Damm@am&2024!', 'الافتتاح قريبا'),
('BR004', 'المدينة المنورة', 'MEDINA', 'admin_medina', 'Medin@$2024Sec', 'مغلق مؤقتا');

-- 7. التحقق
SELECT * FROM public.بيانات_سيرفر ORDER BY id;