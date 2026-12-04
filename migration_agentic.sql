-- BloomBiz Phase 1: Multi-Sector Agentic Schema Migration
-- Run this in the Supabase SQL Editor.

-- 1. Extend public.businesses for service providers & soft-deactivation
ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS experience text,
  ADD COLUMN IF NOT EXISTS pricing text,
  ADD COLUMN IF NOT EXISTS availability text;

DROP POLICY IF EXISTS "Authenticated users can update own business" ON public.businesses;
CREATE POLICY "Authenticated users can update own business"
  ON public.businesses
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Authenticated users can delete own business" ON public.businesses;
CREATE POLICY "Authenticated users can delete own business"
  ON public.businesses
  FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- 2. Create public.students table
CREATE TABLE IF NOT EXISTS public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  college text NOT NULL,
  degree text NOT NULL,
  department text NOT NULL,
  year_of_study text NOT NULL,
  skills text[] NOT NULL DEFAULT '{}',
  interests text[] NOT NULL DEFAULT '{}',
  career_preferences text,
  internship_preferences text,
  city text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS students_active_user_uidx
  ON public.students (user_id)
  WHERE is_active = true;

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can select own student profile" ON public.students;
CREATE POLICY "Authenticated users can select own student profile"
  ON public.students
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can insert own student profile" ON public.students;
CREATE POLICY "Authenticated users can insert own student profile"
  ON public.students
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can update own student profile" ON public.students;
CREATE POLICY "Authenticated users can update own student profile"
  ON public.students
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can delete own student profile" ON public.students;
CREATE POLICY "Authenticated users can delete own student profile"
  ON public.students
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. Seed extensible 3-sector hierarchy in public.categories
INSERT INTO public.categories (name, parent_id)
SELECT v.name, NULL
FROM (
  VALUES
    ('Business Owner'),
    ('Service Provider'),
    ('Student')
) AS v(name)
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.name = v.name AND c.parent_id IS NULL
);

-- Business Owner child categories
INSERT INTO public.categories (name, parent_id)
SELECT v.name, p.id
FROM (
  VALUES
    ('Retail shops'),
    ('Restaurants'),
    ('Gyms and fitness centres'),
    ('Hospitals and clinics'),
    ('Educational institutions'),
    ('Hotels'),
    ('IT companies'),
    ('Photography businesses'),
    ('Other businesses')
) AS v(name)
CROSS JOIN (
  SELECT id FROM public.categories WHERE name = 'Business Owner' AND parent_id IS NULL LIMIT 1
) AS p
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.name = v.name AND c.parent_id = p.id
);

-- Service Provider child categories
INSERT INTO public.categories (name, parent_id)
SELECT v.name, p.id
FROM (
  VALUES
    ('Electricians'),
    ('Plumbers'),
    ('AC repair technicians'),
    ('Freelancers'),
    ('Graphic designers'),
    ('Video editors'),
    ('Web developers'),
    ('Tutors'),
    ('Cleaning services'),
    ('Other service providers')
) AS v(name)
CROSS JOIN (
  SELECT id FROM public.categories WHERE name = 'Service Provider' AND parent_id IS NULL LIMIT 1
) AS p
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.name = v.name AND c.parent_id = p.id
);

-- Student child categories
INSERT INTO public.categories (name, parent_id)
SELECT v.name, p.id
FROM (
  VALUES
    ('Student registration'),
    ('College and university information'),
    ('Course and department'),
    ('Skills'),
    ('Interests'),
    ('Internship preferences'),
    ('Career interests')
) AS v(name)
CROSS JOIN (
  SELECT id FROM public.categories WHERE name = 'Student' AND parent_id IS NULL LIMIT 1
) AS p
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories c WHERE c.name = v.name AND c.parent_id = p.id
);
