-- ==============================================================================
-- SHK ENTERPRISES - CLOTHING PRODUCTS SCHEMA & INITIAL SEED DATA
-- Run this SQL in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'SHK Enterprises',
    title TEXT NOT NULL,
    short_desc TEXT DEFAULT '',
    description TEXT DEFAULT '',
    price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    original_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    discount INTEGER DEFAULT 0,
    image TEXT DEFAULT '',
    gallery JSONB DEFAULT '[]'::jsonb,
    badge TEXT DEFAULT '',
    meta TEXT DEFAULT '',
    specs JSONB DEFAULT '[]'::jsonb,
    spec_details JSONB DEFAULT '{}'::jsonb,
    oem_tag TEXT DEFAULT '',
    stock INTEGER DEFAULT 50,
    in_stock BOOLEAN DEFAULT true,
    rating NUMERIC(2, 1) DEFAULT 4.9,
    reviews_count INTEGER DEFAULT 0,
    compatible_bikes JSONB DEFAULT '[]'::jsonb,
    warranty TEXT DEFAULT '7-Day Easy Return & Size Exchange',
    wholesale_tiers JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.products ALTER COLUMN brand SET DEFAULT 'SHK Enterprises';
ALTER TABLE public.products ALTER COLUMN warranty SET DEFAULT '7-Day Easy Return & Size Exchange';

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products (slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products (is_active);

-- Remove legacy non-clothing seed products if present
DELETE FROM public.products
WHERE id IN ('nex-12v4ah', 'nex-12v5ah', 'fuji-piston-100', 'fuji-piston-150', 'fuji-liner-100', 'fuji-valves-set');

-- Seed all existing clothing products from storefront catalog
INSERT INTO public.products (
    id, slug, category, brand, title, short_desc, description,
    price, original_price, discount, image, gallery, badge, meta,
    specs, spec_details, oem_tag, stock, in_stock, rating, reviews_count,
    compatible_bikes, warranty, wholesale_tiers, is_active
)
VALUES
(
    'shk-hackett-white',
    'hackett-london-white-oxford-shirt',
    'oxford',
    'SHK Enterprises',
    'Hackett London White Oxford Shirt',
    'Crisp button-down collar cotton Oxford shirt with signature chest emblem.',
    'Tailored from breathable 100% long-staple cotton Oxford weave in Pure White. Detailed with a structured button-down collar, mother-of-pearl style buttons, and clean embroidered chest crest for timeless everyday polish.',
    1499.00,
    2199.00,
    32,
    '/images/hackett-white-shirt.jpeg',
    '["/images/hackett-white-shirt.jpeg", "/images/hackett-shirts-wood.jpeg"]'::jsonb,
    '32% OFF',
    'Oxford Shirts · Men''s',
    '["100% Cotton", "Button-Down Collar", "S – XXL", "Regular Tailored"]'::jsonb,
    '{"Fabric": "100% Combed Cotton Oxford", "Collar": "Structured Button-Down", "Fit": "Modern Tailored Fit", "Color": "Pure White", "Sizes": "S, M, L, XL, XXL", "Care": "Cold Machine Wash"}'::jsonb,
    'New Arrival',
    95,
    true,
    4.9,
    164,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1349}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1229}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 1124}]'::jsonb,
    true
),
(
    'shk-ck-corduroy',
    'calvin-klein-premium-corduroy-shirt',
    'corduroy',
    'SHK Enterprises',
    'Calvin Klein Corduroy Shirt',
    'Soft-touch breathable fine-wale corduroy shirt in sage green & 5 shades.',
    'Crafted from imported fine-wale cotton corduroy engineered for a plush soft handfeel and lasting structure. Features a classic spread collar, tonal chest embroidery, and durable button cuffs.',
    1699.00,
    2499.00,
    32,
    '/images/ck-corduroy-shirt.jpeg',
    '["/images/ck-corduroy-shirt.jpeg", "/images/hackett-shirts-wood.jpeg"]'::jsonb,
    '32% OFF',
    'Corduroy · Men''s Wear',
    '["Fine-Wale Corduroy", "Soft Touch", "S – XXL", "5 Colors"]'::jsonb,
    '{"Fabric": "100% Premium Cotton Corduroy", "Texture": "Fine-Wale Soft Rib", "Fit": "Smart Casual Tailored", "Color": "Sage Green / White / Gray / Maroon / Black", "Sizes": "S, M, L, XL, XXL", "Care": "Gentle Cold Wash"}'::jsonb,
    'Bestseller',
    74,
    true,
    4.9,
    142,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1529}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1393}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 1274}]'::jsonb,
    true
),
(
    'shk-polo-linen-street',
    'polo-sea-green-linen-shirt',
    'linen',
    'SHK Enterprises',
    'Polo Sea Green Linen Shirt',
    'Breathable linen-cotton button-down shirt built for sharp summer elegance.',
    'Woven from lightweight textured linen-cotton blend in refreshing sea green. Designed with a classic button-down collar, crisp rolled-sleeve proportion, and signature chest pony embroidery.',
    1599.00,
    2399.00,
    33,
    '/images/polo-street-editorial.jpeg',
    '["/images/polo-street-editorial.jpeg", "/images/polo-slimfit-shirt.jpeg", "/images/polo-linen-grid.jpeg"]'::jsonb,
    '33% OFF',
    'Linen Shirts · Top Pick',
    '["Linen Blend", "Breathable", "S – XXL", "Sea Green"]'::jsonb,
    '{"Fabric": "Textured Linen-Cotton Blend", "Collar": "Button-Down Collar", "Fit": "Modern Slim Tailored", "Color": "Sea Green", "Sizes": "S, M, L, XL, XXL", "Care": "Cold Gentle Wash"}'::jsonb,
    'Top Pick',
    82,
    true,
    5.0,
    198,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1439}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1311}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 1199}]'::jsonb,
    true
),
(
    'shk-polo-linen-grid',
    'polo-linen-signature-8-shades',
    'linen',
    'SHK Enterprises',
    'Polo Linen Signature Edit',
    'Curated 8-colorway linen & chambray button-down collection.',
    'Our signature Polo linen and chambray shirt lineup spanning slate blue, rust terracotta, powder rose, olive, cream, and deep espresso. Tailored for effortless pairing with chinos or denim.',
    1499.00,
    2199.00,
    32,
    '/images/polo-linen-grid.jpeg',
    '["/images/polo-linen-grid.jpeg", "/images/polo-shirts-stone.jpeg"]'::jsonb,
    '32% OFF',
    'Linen Shirts · 8 Shades',
    '["Pure Linen Blend", "8 Shades", "S – XXL", "Lightweight"]'::jsonb,
    '{"Fabric": "Breathable Linen-Cotton", "Collar": "Classic Button-Down", "Fit": "Custom Tailored Fit", "Shades": "8 Curated Colorways", "Sizes": "S, M, L, XL, XXL", "Care": "Cold Machine Wash"}'::jsonb,
    'New Arrival',
    88,
    true,
    4.9,
    134,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1349}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1229}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 1124}]'::jsonb,
    true
),
(
    'shk-hackett-heritage',
    'hackett-heritage-oxford-collection',
    'packs',
    'SHK Enterprises',
    'Hackett Heritage Oxford Shirt',
    'Rich brushed-cotton button-downs across 9 timeless earthy & monochrome tones.',
    'Precision-cut Hackett London Oxford button-downs available in espresso, olive, forest green, champagne sand, crisp white, charcoal, and luxury black. Engineered with dual-stitch seams and crisp collar roll.',
    1399.00,
    1999.00,
    30,
    '/images/hackett-shirts-wood.jpeg',
    '["/images/hackett-shirts-wood.jpeg", "/images/hackett-white-shirt.jpeg"]'::jsonb,
    '30% OFF',
    'Signature Edit · 9 Shades',
    '["Brushed Cotton", "9 Shades", "S – XXL", "Button-Down"]'::jsonb,
    '{"Fabric": "100% Heavyweight Brushed Cotton", "Collar": "Button-Down Oxford", "Fit": "Tailored Smart Fit", "Shades": "9 Signature Tones", "Sizes": "S, M, L, XL, XXL", "Care": "Cold Wash Inside Out"}'::jsonb,
    'Limited Drop',
    90,
    true,
    4.9,
    156,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1259}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1147}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 1049}]'::jsonb,
    true
),
(
    'shk-polo-slimfit',
    'polo-slim-fit-linen-shirt',
    'slimfit',
    'SHK Enterprises',
    'Polo Slim Fit Linen Shirt',
    'Modern slim-fit textured linen blend with button-down collar & logo embroidery.',
    'Cut for a sharp modern silhouette without sacrificing breathability. Features textured sea-green linen weave, pearlized buttons, and reinforced collar points for all-day crispness.',
    1549.00,
    2299.00,
    33,
    '/images/polo-slimfit-shirt.jpeg',
    '["/images/polo-slimfit-shirt.jpeg", "/images/polo-street-editorial.jpeg"]'::jsonb,
    '33% OFF',
    'Slim Fit · Linen Blend',
    '["Slim Fit", "Linen Blend", "S – XXL", "Embroidered"]'::jsonb,
    '{"Fabric": "Textured Linen Blend", "Collar": "Button-Down", "Fit": "Sharp Slim Fit", "Color": "Sea Green", "Sizes": "S, M, L, XL, XXL", "Care": "Gentle Cold Wash"}'::jsonb,
    'Sharp Look',
    70,
    true,
    4.8,
    118,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1394}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1270}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 1162}]'::jsonb,
    true
),
(
    'shk-polo-stone-pack',
    'polo-classic-washed-cotton-shirt',
    'mens',
    'SHK Enterprises',
    'Polo Classic Washed Shirt',
    'Garment-washed Oxford & linen shirts across 9 pastel & dark tones.',
    'Enzyme-washed for an effortlessly broken-in feel from day one. Available in denim slate, sky blue, oat cream, burnt sienna, dusty rose, olive moss, aqua, and deep plum-black.',
    1299.00,
    1899.00,
    32,
    '/images/polo-shirts-stone.jpeg',
    '["/images/polo-shirts-stone.jpeg", "/images/polo-linen-grid.jpeg"]'::jsonb,
    '32% OFF',
    'Men''s Wear · Washed Cotton',
    '["Garment Washed", "9 Shades", "S – XXL", "Breathable"]'::jsonb,
    '{"Fabric": "100% Washed Cotton Linen", "Collar": "Button-Down", "Fit": "Classic Relaxed Fit", "Shades": "9 Curated Tones", "Sizes": "S, M, L, XL, XXL", "Care": "Machine Wash Cold"}'::jsonb,
    'Everyday Core',
    115,
    true,
    4.9,
    175,
    '["Size S", "Size M", "Size L", "Size XL", "Size XXL"]'::jsonb,
    '7-Day Easy Return & Size Exchange',
    '[{"minQty": 5, "discountPercent": 10, "pricePerUnit": 1169}, {"minQty": 15, "discountPercent": 18, "pricePerUnit": 1065}, {"minQty": 30, "discountPercent": 25, "pricePerUnit": 974}]'::jsonb,
    true
)
ON CONFLICT (id) DO UPDATE SET
    slug = EXCLUDED.slug,
    category = EXCLUDED.category,
    brand = EXCLUDED.brand,
    title = EXCLUDED.title,
    short_desc = EXCLUDED.short_desc,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    original_price = EXCLUDED.original_price,
    discount = EXCLUDED.discount,
    image = EXCLUDED.image,
    gallery = EXCLUDED.gallery,
    badge = EXCLUDED.badge,
    meta = EXCLUDED.meta,
    specs = EXCLUDED.specs,
    spec_details = EXCLUDED.spec_details,
    oem_tag = EXCLUDED.oem_tag,
    stock = EXCLUDED.stock,
    in_stock = EXCLUDED.in_stock,
    compatible_bikes = EXCLUDED.compatible_bikes,
    warranty = EXCLUDED.warranty,
    wholesale_tiers = EXCLUDED.wholesale_tiers,
    is_active = EXCLUDED.is_active,
    updated_at = TIMEZONE('utc'::text, NOW());

-- Row Level Security: public read, service_role full write access
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products"
    ON public.products
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Anon full access for products" ON public.products;
DROP POLICY IF EXISTS "Service role full access products" ON public.products;
CREATE POLICY "Service role full access products"
    ON public.products
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
