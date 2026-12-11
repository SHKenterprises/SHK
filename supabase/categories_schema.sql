-- ==============================================================================
-- SHK ENTERPRISES - CLOTHING CATEGORIES SCHEMA & INITIAL SEED DATA
-- Run this SQL in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'SHK Enterprises',
    slug TEXT NOT NULL UNIQUE,
    description TEXT DEFAULT '',
    image TEXT DEFAULT '/images/polo-street-editorial.jpeg',
    product_count INTEGER DEFAULT 0,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Ensure columns exist if categories table was created from an earlier schema
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL;
ALTER TABLE public.categories ALTER COLUMN brand SET DEFAULT 'SHK Enterprises';

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories (slug);
CREATE INDEX IF NOT EXISTS idx_categories_order ON public.categories (display_order);

-- Remove legacy non-clothing seed categories if present
DELETE FROM public.categories WHERE id IN ('battery', 'piston', 'liner', 'valves');

-- Insert initial clothing categories (preserves existing hardcoded storefront categories)
INSERT INTO public.categories (id, name, brand, slug, description, image, product_count, display_order, is_active)
VALUES
(
    'mens',
    'Men''s Wear',
    'SHK Enterprises',
    'mens',
    'Garment-washed cotton shirts, oversized luxury tees, and timeless everyday menswear essentials.',
    '/images/polo-street-editorial.jpeg',
    4,
    1,
    true
),
(
    'oxford',
    'Oxford Shirts',
    'SHK Enterprises',
    'oxford',
    'Crisp button-down collar cotton Oxford shirts tailored in breathable long-staple weaves.',
    '/images/hackett-white-shirt.jpeg',
    2,
    2,
    true
),
(
    'linen',
    'Linen Shirts',
    'SHK Enterprises',
    'linen',
    'Lightweight textured linen-cotton shirts across 8 refreshing shades for effortless warm-weather elegance.',
    '/images/polo-linen-grid.jpeg',
    2,
    3,
    true
),
(
    'corduroy',
    'Corduroy Shirts',
    'SHK Enterprises',
    'corduroy',
    'Imported fine-wale cotton corduroy shirts with soft touch and lasting structured drape.',
    '/images/ck-corduroy-shirt.jpeg',
    2,
    4,
    true
),
(
    'slimfit',
    'Slim Fit',
    'SHK Enterprises',
    'slimfit',
    'Modern slim-fit textured linen blends designed for a sharp, tailored everyday silhouette.',
    '/images/polo-slimfit-shirt.jpeg',
    2,
    5,
    true
),
(
    'packs',
    'Signature Edit',
    'SHK Enterprises',
    'packs',
    'Curated multi-shade Heritage shirt collections spanning earthy, olive, champagne, and monochrome tones.',
    '/images/hackett-shirts-wood.jpeg',
    2,
    6,
    true
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    slug = EXCLUDED.slug,
    description = EXCLUDED.description,
    image = EXCLUDED.image,
    display_order = EXCLUDED.display_order,
    is_active = EXCLUDED.is_active,
    updated_at = TIMEZONE('utc'::text, NOW());

-- Row Level Security: public read active categories, service_role full write access
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories"
    ON public.categories
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Anon full access for categories" ON public.categories;
DROP POLICY IF EXISTS "Service role full access categories" ON public.categories;
CREATE POLICY "Service role full access categories"
    ON public.categories
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
