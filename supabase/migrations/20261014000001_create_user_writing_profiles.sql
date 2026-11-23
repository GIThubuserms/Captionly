-- One writing profile per user. Fields match DEFAULT_WRITING_PROFILE.
CREATE TABLE public.writing_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  tone TEXT NOT NULL DEFAULT 'Casual'
    CHECK (tone IN ('Casual', 'Professional', 'Motivational', 'Funny', 'Storytelling', 'Minimal')),
  length TEXT NOT NULL DEFAULT 'Short'
    CHECK (length IN ('Short', 'Medium', 'Long')),
  emoji TEXT NOT NULL DEFAULT 'Minimal'
    CHECK (emoji IN ('None', 'Minimal', 'Expressive')),
  voice TEXT NOT NULL DEFAULT 'Natural & authentic'
    CHECK (voice IN ('Natural & authentic', 'Bold & confident', 'Warm & friendly')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.writing_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own writing profile"
  ON public.writing_profiles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own writing profile"
  ON public.writing_profiles FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own writing profile"
  ON public.writing_profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own writing profile"
  ON public.writing_profiles FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.writing_profiles TO authenticated;
