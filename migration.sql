-- BloomBiz Supabase Migration Script
-- Run this in the Supabase SQL Editor.

-- 1. Add missing columns to public.businesses
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS owner_name text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS service_area text,
  ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'business',
  ADD COLUMN IF NOT EXISTS subcategory text;

-- 2. Seed any missing categories from src/data/content.ts
INSERT INTO public.categories (name)
SELECT v.name
FROM (
  VALUES
    ('Manufacturing and Supply'),
    ('Logistics and Distribution'),
    ('Professional Services'),
    ('Technology and Software'),
    ('Marketing and Creative'),
    ('Food and Hospitality'),
    ('Construction and Real Estate'),
    ('Health and Wellness'),
    ('Education and Training'),
    ('Energy and Sustainability')
) AS v(name)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.categories c
  WHERE c.name = v.name
);

-- Allow reading categories during registration and browsing
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to categories" ON public.categories;
CREATE POLICY "Allow public read access to categories"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Enable RLS and set up INSERT and SELECT policies on public.businesses
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can insert own business" ON public.businesses;
CREATE POLICY "Authenticated users can insert own business"
  ON public.businesses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Authenticated users can select own business" ON public.businesses;
CREATE POLICY "Authenticated users can select own business"
  ON public.businesses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

-- 4. Enable RLS and set up INSERT and SELECT policies on public.services
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can insert services for own business" ON public.services;
CREATE POLICY "Authenticated users can insert services for own business"
  ON public.services
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.businesses b
      WHERE b.id = services.business_id
        AND b.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Authenticated users can select services for own business" ON public.services;
CREATE POLICY "Authenticated users can select services for own business"
  ON public.services
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.businesses b
      WHERE b.id = services.business_id
        AND b.owner_id = auth.uid()
    )
  );
