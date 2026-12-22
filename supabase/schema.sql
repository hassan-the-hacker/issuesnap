-- IssueSnap Database Schema & Row Level Security (RLS)
-- Run this in your Supabase SQL Editor.

-- 1. Enable pgcrypto / uuid generation if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create bug_reports table
CREATE TABLE IF NOT EXISTS public.bug_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 160),
  description TEXT NOT NULL CHECK (char_length(trim(description)) BETWEEN 5 AND 4000),
  steps_to_reproduce JSONB NOT NULL CHECK (jsonb_typeof(steps_to_reproduce) = 'array' AND jsonb_array_length(steps_to_reproduce) >= 1),
  expected_result TEXT NOT NULL CHECK (char_length(trim(expected_result)) BETWEEN 2 AND 2000),
  actual_result TEXT NOT NULL CHECK (char_length(trim(actual_result)) BETWEEN 2 AND 2000),
  severity TEXT NOT NULL CHECK (severity IN ('Critical', 'High', 'Medium', 'Low')),
  priority TEXT NOT NULL CHECK (priority IN ('Urgent', 'High', 'Normal', 'Low')),
  environment TEXT NOT NULL CHECK (environment IN ('Website', 'Web app', 'Other')),
  browser TEXT NOT NULL DEFAULT '' CHECK (char_length(browser) <= 120),
  operating_system TEXT NOT NULL DEFAULT '' CHECK (char_length(operating_system) <= 120),
  page_url TEXT NOT NULL DEFAULT '' CHECK (
    page_url = '' OR page_url ~* '^https?://[^\s/$.?#].[^\s]*$'
  ),
  screenshot_path TEXT DEFAULT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Index for fast user-scoped queries
CREATE INDEX IF NOT EXISTS idx_bug_reports_user_created
  ON public.bug_reports (user_id, created_at DESC);

-- 4. Automatically update updated_at on row modification
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_bug_reports_updated_at ON public.bug_reports;
CREATE TRIGGER trg_bug_reports_updated_at
  BEFORE UPDATE ON public.bug_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Enable Row Level Security (RLS)
ALTER TABLE public.bug_reports ENABLE ROW LEVEL SECURITY;

-- 6. Strict user-owned RLS policies
DROP POLICY IF EXISTS "Users can view own bug reports" ON public.bug_reports;
CREATE POLICY "Users can view own bug reports"
  ON public.bug_reports
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own bug reports" ON public.bug_reports;
CREATE POLICY "Users can insert own bug reports"
  ON public.bug_reports
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own bug reports" ON public.bug_reports;
CREATE POLICY "Users can update own bug reports"
  ON public.bug_reports
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own bug reports" ON public.bug_reports;
CREATE POLICY "Users can delete own bug reports"
  ON public.bug_reports
  FOR DELETE
  USING (auth.uid() = user_id);

-- 7. Optional Storage bucket for screenshot attachments (PNG, JPG, WEBP up to 5MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'bug-screenshots',
  'bug-screenshots',
  false,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users can upload own screenshots" ON storage.objects;
CREATE POLICY "Users can upload own screenshots"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'bug-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can view own screenshots" ON storage.objects;
CREATE POLICY "Users can view own screenshots"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'bug-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete own screenshots" ON storage.objects;
CREATE POLICY "Users can delete own screenshots"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'bug-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
