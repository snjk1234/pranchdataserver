-- ==========================================
-- 1. ENUMS AND EXTENSIONS
-- ==========================================
CREATE TYPE public.branch_status AS ENUM ('pending', 'opened', 'closed');

-- ==========================================
-- 2. TABLES CREATION
-- ==========================================

-- A. Brands Table
CREATE TABLE IF NOT EXISTS public.brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    code_range_start INTEGER NOT NULL,
    code_range_end INTEGER NOT NULL,
    requires_extended_info BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_brand_range CHECK (code_range_start <= code_range_end)
);

-- B. Regions Table
CREATE TABLE IF NOT EXISTS public.regions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    area_code TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- C. Branches Table
CREATE TABLE IF NOT EXISTS public.branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID REFERENCES public.brands(id) ON DELETE RESTRICT NOT NULL,
    region_id UUID REFERENCES public.regions(id) ON DELETE RESTRICT NOT NULL,
    arabic_name TEXT NOT NULL,
    english_name TEXT NOT NULL,
    branch_number INTEGER NOT NULL,
    tax_number TEXT,
    street TEXT,
    city TEXT,
    status public.branch_status DEFAULT 'pending'::public.branch_status NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_brand_branch_number UNIQUE (brand_id, branch_number)
);

-- D. Assets Table
CREATE TABLE IF NOT EXISTS public.assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID REFERENCES public.branches(id) ON DELETE CASCADE NOT NULL UNIQUE,
    big_printer_name TEXT NOT NULL UNIQUE,
    small_printer_name TEXT NOT NULL,
    serial_number TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 3. AUTOMATIC BRANCH NUMBER TRIGGER
-- ==========================================
CREATE OR REPLACE FUNCTION public.tr_fn_generate_branch_number()
RETURNS TRIGGER AS $$
DECLARE
    v_start INTEGER;
    v_end INTEGER;
    v_next_num INTEGER;
BEGIN
    -- 1. Get code range for the brand
    SELECT code_range_start, code_range_end 
    INTO v_start, v_end
    FROM public.brands
    WHERE id = NEW.brand_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Brand not found';
    END IF;

    -- 2. Safely get the next number
    SELECT COALESCE(MAX(branch_number), v_start - 1) + 1
    INTO v_next_num
    FROM public.branches
    WHERE brand_id = NEW.brand_id;

    -- 3. Range check
    IF v_next_num > v_end THEN
        RAISE EXCEPTION 'Maximum branch limit reached for this brand (Range: % - %)', v_start, v_end;
    END IF;

    NEW.branch_number := v_next_num;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_auto_generate_branch_number
    BEFORE INSERT ON public.branches
    FOR EACH ROW
    EXECUTE FUNCTION public.tr_fn_generate_branch_number();

-- ==========================================
-- 4. ROLE-BASED ACCESS CONTROL (RBAC) FUNCTIONS
-- ==========================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN COALESCE(
        (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'admin',
        false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 5. IMMUTABILITY OF PRINTER NAMES TRIGGER
-- ==========================================
CREATE OR REPLACE FUNCTION public.tr_fn_enforce_printer_immutability()
RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.big_printer_name IS DISTINCT FROM OLD.big_printer_name OR 
        NEW.small_printer_name IS DISTINCT FROM OLD.small_printer_name) THEN
        
        IF NOT public.is_admin() THEN
            RAISE EXCEPTION 'Only administrators can modify printer names after creation.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trigger_enforce_printer_immutability
    BEFORE UPDATE ON public.assets
    FOR EACH ROW
    EXECUTE FUNCTION public.tr_fn_enforce_printer_immutability();

-- ==========================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;

-- Read policies
CREATE POLICY "Allow public read access to brands" ON public.brands FOR SELECT USING (true);
CREATE POLICY "Allow public read access to regions" ON public.regions FOR SELECT USING (true);
CREATE POLICY "Allow public read access to branches" ON public.branches FOR SELECT USING (true);
CREATE POLICY "Allow public read access to assets" ON public.assets FOR SELECT USING (true);

-- Insert policies
CREATE POLICY "Allow authenticated branch inserts" ON public.branches FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated asset inserts" ON public.assets FOR INSERT TO authenticated WITH CHECK (true);

-- Update policies (block closed branch updates unless admin)
CREATE POLICY "Restrict updates on closed branches" ON public.branches 
    FOR UPDATE 
    TO authenticated 
    USING (status != 'closed' OR public.is_admin())
    WITH CHECK (status != 'closed' OR public.is_admin());

CREATE POLICY "Restrict updates on assets of closed branches" ON public.assets
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.branches
            WHERE branches.id = assets.branch_id
            AND (branches.status != 'closed' OR public.is_admin())
        )
    );

-- Delete policies (admins only)
CREATE POLICY "Allow branch deletes for admins only" ON public.branches FOR DELETE TO authenticated USING (public.is_admin());
CREATE POLICY "Allow asset deletes for admins only" ON public.assets FOR DELETE TO authenticated USING (public.is_admin());

-- ==========================================
-- 7. ATOMIC TRANSACTION SAVES (RPC Function)
-- ==========================================
CREATE OR REPLACE FUNCTION public.create_branch_with_assets(
    p_brand_id UUID,
    p_region_id UUID,
    p_arabic_name TEXT,
    p_english_name TEXT,
    p_tax_number TEXT,
    p_street TEXT,
    p_city TEXT,
    p_status public.branch_status,
    p_big_printer_name TEXT,
    p_small_printer_name TEXT,
    p_serial_number TEXT
)
RETURNS JSONB AS $$
DECLARE
    v_new_branch_id UUID;
    v_branch_number INTEGER;
BEGIN
    -- Insert Branch
    INSERT INTO public.branches (
        brand_id, region_id, arabic_name, english_name, tax_number, street, city, status
    ) VALUES (
        p_brand_id, p_region_id, p_arabic_name, p_english_name, p_tax_number, p_street, p_city, p_status
    ) RETURNING id, branch_number INTO v_new_branch_id, v_branch_number;

    -- Insert Asset
    INSERT INTO public.assets (
        branch_id, big_printer_name, small_printer_name, serial_number
    ) VALUES (
        v_new_branch_id, p_big_printer_name, p_small_printer_name, p_serial_number
    );

    RETURN jsonb_build_object(
        'success', true,
        'branch_id', v_new_branch_id,
        'branch_number', v_branch_number
    );
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION '%', SQLERRM;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 8. INITIAL SEEDING
-- ==========================================
INSERT INTO public.brands (name, code_range_start, code_range_end, requires_extended_info) VALUES
('Franchis', 1000, 1999, true),
('JOMLA', 2000, 2999, true),
('Florina', 3000, 3999, true),
('Distributor', 4000, 4999, false),
('Skechers', 5000, 5999, false),
('Filanto', 6000, 6999, true)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.regions (name, area_code) VALUES
('Riyadh Central', 'RUH-01'),
('Jeddah Coast', 'JED-02'),
('Eastern Province', 'DMM-03'),
('Northern Zone', 'NEOM-04')
ON CONFLICT (name) DO NOTHING;