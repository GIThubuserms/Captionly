-- One row per caption, using the same field names as the app's History data.
CREATE TABLE public.captions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(trim(title)) > 0),
  text TEXT NOT NULL CHECK (length(trim(text)) > 0),
  platform TEXT NOT NULL,
  tone TEXT NOT NULL,
  topic TEXT,
  goal TEXT,
  language TEXT NOT NULL DEFAULT 'English',
  approach TEXT,
  photo_path TEXT,
  favorite BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Format created_at as the displayed date in the app; do not store "Today".
-- photo_path will hold a Storage object path, not a temporary device URI.
CREATE INDEX captions_user_created_at_idx
  ON public.captions (user_id, created_at DESC);

ALTER TABLE public.captions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own captions"
  ON public.captions FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own captions"
  ON public.captions FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own captions"
  ON public.captions FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own captions"
  ON public.captions FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.captions TO authenticated;
