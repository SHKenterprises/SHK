-- ==============================================================================
-- SHK ENTERPRISES - UNIFIED SCHEMA FOR VISITORS, HOME HERO IMAGE,
-- CLIENT TESTIMONIALS, NEWSLETTER SUBSCRIBERS & CONTACT ISSUES
-- Run this single SQL file in Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- Note: Uses your existing public."user" table from auth_schema.sql
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. WEBSITE VISITS / TRAFFIC LOG (public.site_visits)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    visitor_id TEXT NOT NULL,
    visitor_type TEXT NOT NULL DEFAULT 'Guest' CHECK (visitor_type IN ('Guest', 'Registered')),
    user_id TEXT,
    user_name TEXT DEFAULT '',
    user_email TEXT DEFAULT '',
    path TEXT NOT NULL DEFAULT '/',
    device TEXT NOT NULL DEFAULT 'Desktop',
    referrer TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_site_visits_created_at ON public.site_visits (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_visits_path ON public.site_visits (path);
CREATE INDEX IF NOT EXISTS idx_site_visits_visitor_id ON public.site_visits (visitor_id);

ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access site_visits" ON public.site_visits;
CREATE POLICY "Service role full access site_visits"
    ON public.site_visits
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 2. HOMEPAGE HERO IMAGE (public.hero_slides - single active hero record SLIDE-1)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hero_slides (
    id TEXT PRIMARY KEY,
    badge TEXT NOT NULL DEFAULT 'SHK ENTERPRISES',
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    cta_text TEXT NOT NULL DEFAULT 'Shop Now',
    cta_link TEXT NOT NULL DEFAULT '/products',
    image TEXT NOT NULL DEFAULT '/images/hero-image.png',
    status TEXT NOT NULL DEFAULT 'Active',
    display_order INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.hero_slides ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL;

CREATE INDEX IF NOT EXISTS idx_hero_slides_order ON public.hero_slides (display_order ASC);

-- Clean up any legacy non-clothing seed slides if previously inserted
DELETE FROM public.hero_slides
WHERE id IN ('SLIDE-2', 'SLIDE-3')
  AND (image LIKE '%piston%' OR image LIKE '%battery%' OR title ILIKE '%Cold Cranking%');

INSERT INTO public.hero_slides (
    id, badge, title, subtitle, cta_text, cta_link, image, status, display_order
)
VALUES (
    'SLIDE-1',
    'SHK ENTERPRISES',
    'Wear Your Attitude',
    'Upgrade your wardrobe with the latest trends and unmatched quality.',
    'Shop Now',
    '/products',
    '/images/hero-image.png',
    'Active',
    1
)
ON CONFLICT (id) DO UPDATE SET
    badge = EXCLUDED.badge,
    title = EXCLUDED.title,
    subtitle = EXCLUDED.subtitle,
    cta_text = EXCLUDED.cta_text,
    cta_link = EXCLUDED.cta_link,
    image = EXCLUDED.image,
    status = 'Active',
    display_order = EXCLUDED.display_order,
    updated_at = TIMEZONE('utc'::text, NOW());

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anon full access for hero_slides" ON public.hero_slides;
DROP POLICY IF EXISTS "Public can view hero_slides" ON public.hero_slides;
CREATE POLICY "Public can view hero_slides"
    ON public.hero_slides
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Service role full access hero_slides" ON public.hero_slides;
CREATE POLICY "Service role full access hero_slides"
    ON public.hero_slides
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 3. CLIENT TESTIMONIALS / REVIEWS SECTION (public.client_testimonials)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.client_testimonials (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Verified Buyer',
    location TEXT NOT NULL DEFAULT '',
    badge TEXT NOT NULL DEFAULT '',
    quote TEXT NOT NULL,
    stars INTEGER NOT NULL DEFAULT 5 CHECK (stars >= 1 AND stars <= 5),
    initials TEXT NOT NULL DEFAULT 'SH',
    avatar_bg TEXT NOT NULL DEFAULT 'linear-gradient(135deg, #27272a, #111111)',
    display_order INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_client_testimonials_order ON public.client_testimonials (display_order ASC);
CREATE INDEX IF NOT EXISTS idx_client_testimonials_active ON public.client_testimonials (is_active);

INSERT INTO public.client_testimonials (
    id, name, role, location, badge, quote, stars, initials, avatar_bg, display_order, is_active
)
VALUES
(
    'client-1',
    'Rohan Mehta',
    'Verified Buyer',
    'Mumbai, Maharashtra',
    'Hackett White Oxford Shirt',
    'Amazing quality and super stylish! The combed cotton weave feels crisp and holds its structure after multiple washes. SHK never disappoints.',
    5,
    'RM',
    'linear-gradient(135deg, #27272a, #111111)',
    1,
    true
),
(
    'client-2',
    'Sneha Patil',
    'Verified Buyer',
    'Pune, Maharashtra',
    'Polo Sea Green Linen Shirt',
    'Best men''s shirt collection in my wardrobe right now. Breathable textured linen, luxury champagne packaging, and a razor-sharp fit.',
    5,
    'SP',
    'linear-gradient(135deg, #b8915c, #8a693d)',
    2,
    true
),
(
    'client-3',
    'Aman Sharma',
    'Verified Buyer',
    'New Delhi',
    'Calvin Klein Corduroy Shirt',
    'Trendy colors and great service. The fine-wale corduroy shirt is insanely soft and looks effortless both casually and dressed up.',
    5,
    'AS',
    'linear-gradient(135deg, #3f3f46, #18181b)',
    3,
    true
),
(
    'client-4',
    'Kabir Malhotra',
    'Verified Buyer',
    'Bengaluru, Karnataka',
    'Hackett Heritage Oxford',
    'Ordered three colorways from the Heritage Oxford collection. Button-down collar roll and stitching feel genuinely bespoke.',
    5,
    'KM',
    'linear-gradient(135deg, #1f2937, #111111)',
    4,
    true
),
(
    'client-5',
    'Ananya Kapoor',
    'Verified Buyer',
    'Chandigarh',
    'Polo Slim Fit Linen',
    'Fabric weight and drape are unreal for the price. Easy 7-day size exchange gave me complete confidence ordering online.',
    5,
    'AK',
    'linear-gradient(135deg, #786348, #4d3f2c)',
    5,
    true
),
(
    'client-6',
    'Vikram Rathore',
    'Verified Buyer',
    'Jaipur, Rajasthan',
    'Polo Classic Washed Shirt',
    'Garment-washed cotton feels super soft and comfortable all day. Fast delivery and neat packaging.',
    5,
    'VR',
    'linear-gradient(135deg, #292524, #111111)',
    6,
    true
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.client_testimonials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view client_testimonials" ON public.client_testimonials;
CREATE POLICY "Public can view client_testimonials"
    ON public.client_testimonials
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Service role full access client_testimonials" ON public.client_testimonials;
CREATE POLICY "Service role full access client_testimonials"
    ON public.client_testimonials
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 5. NEWSLETTER SUBSCRIBERS ("Stay in Style") (public.subscribers)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subscribers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'Subscribed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.subscribers ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Subscribed';

CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.subscribers (email);
CREATE INDEX IF NOT EXISTS idx_subscribers_created_at ON public.subscribers (created_at DESC);

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.subscribers;
DROP POLICY IF EXISTS "Service role full access subscribers" ON public.subscribers;
CREATE POLICY "Service role full access subscribers"
    ON public.subscribers
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 6. CONTACT PAGE ISSUES / SUPPORT TICKETS (public.contact_issues)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number TEXT NOT NULL UNIQUE,
    user_id TEXT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Order & Delivery Issue',
    order_number TEXT DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved')),
    admin_notes TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_issues_status ON public.contact_issues (status);
CREATE INDEX IF NOT EXISTS idx_contact_issues_created_at ON public.contact_issues (created_at DESC);

ALTER TABLE public.contact_issues ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access contact_issues" ON public.contact_issues;
CREATE POLICY "Service role full access contact_issues"
    ON public.contact_issues
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
