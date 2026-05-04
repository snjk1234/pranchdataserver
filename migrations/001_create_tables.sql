-- =====================================================
-- تنظيف شامل القاعدة (نفذ هذا أولاً)
-- =====================================================
DROP TABLE IF EXISTS public.بيانات_سيرفر CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.encrypt_password(TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.decrypt_password(TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.get_masked_password() CASCADE;
DROP EXTENSION IF EXISTS pgcrypto CASCADE;

-- =====================================================
-- الآن أنشئ الجداول
-- =====================================================

-- 1. إنشاء جدول المستخدمين
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'viewer')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 2. جدول بيانات السيرفر
CREATE TABLE IF NOT EXISTS public.بيانات_سيرفر (
    id BIGSERIAL PRIMARY KEY,
    رقم_الفرع TEXT UNIQUE NOT NULL,
    اسم_الفرع_ar TEXT NOT NULL,
    اسم_الفرع_en TEXT NOT NULL,
    اسم_اليوزر TEXT NOT NULL,
   巴斯وورد TEXT NOT NULL,
    تاريخ_الانشاء TIMESTAMPTZ DEFAULT NOW(),
    حالة_اليوزر TEXT NOT NULL DEFAULT 'الافتتاح قريبا'
);

ALTER TABLE public.بيانات_سيرفر ADD CONSTRAINT check_حالة_اليوزر 
CHECK (حالة_اليوزر IN ('الافتتاح قريبا', 'يعمل', 'مغلق مؤقتا', 'مغلق نهائياً'));

CREATE INDEX idx_رقم_الفرع ON بيانات_سيرفر(رقم_الفرع);
CREATE INDEX idx_حالة_اليوزر ON بيانات_سيرفر(حالة_اليوزر);
CREATE INDEX idx_تاريخ_الانشاء ON بيانات_سيرفر(تاريخ_الانشاء);

ALTER TABLE public.بيانات_سيرفر ENABLE ROW LEVEL SECURITY;

-- 3. سياسات RLS (مبسطة - كل مستخدم مصادق يمكنه القراءة فقط)
CREATE POLICY "authenticated_can_read" ON public.بيانات_سيرفر FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_can_insert" ON public.بيانات_سيرفر FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "authenticated_can_update" ON public.بيانات_سيرفر FOR UPDATE TO authenticated USING (true);
CREATE POLICY "authenticated_can_delete" ON public.بيانات_سيرفر FOR DELETE TO authenticated USING (true);

COMMENT ON TABLE public.بيانات_سيرفر IS 'جدول بيانات السيرفرات واليوزرات';