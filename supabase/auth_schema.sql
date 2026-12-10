-- ==============================================================================
-- SHK ENTERPRISES - USER TABLE SCHEMA (JWT COOKIE AUTHENTICATION)
-- Run this SQL in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- Note: "user" is a reserved keyword in PostgreSQL, so DDL quotes it as "user".
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop old session / API key tables if previously created
DROP TABLE IF EXISTS public.api_keys CASCADE;
DROP TABLE IF EXISTS public.user_sessions CASCADE;

-- USER INFORMATION TABLE
CREATE TABLE IF NOT EXISTS public."user" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    city TEXT DEFAULT '',
    state TEXT DEFAULT '',
    pincode TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_email ON public."user" (email);

-- ROW LEVEL SECURITY (Only server-side service_role reads/writes password hashes)
ALTER TABLE public."user" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access user" ON public."user";
CREATE POLICY "Service role full access user"
    ON public."user"
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
