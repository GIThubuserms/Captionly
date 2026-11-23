CREATE TABLE public.caption_generations (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE (id, user_id)
);
CREATE INDEX caption_generations_usage_idx ON public.caption_generations (user_id, created_at);
ALTER TABLE public.caption_generations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own generations" ON public.caption_generations
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
REVOKE ALL ON public.caption_generations FROM anon, authenticated;
GRANT SELECT ON public.caption_generations TO authenticated;
GRANT ALL ON public.caption_generations TO service_role;

ALTER TABLE public.captions ADD COLUMN generation_id UUID;
ALTER TABLE public.captions ADD COLUMN position SMALLINT CHECK (position BETWEEN 1 AND 3);
ALTER TABLE public.captions ADD CONSTRAINT captions_generation_owner_fk
  FOREIGN KEY (generation_id, user_id) REFERENCES public.caption_generations (id, user_id) ON DELETE CASCADE;
ALTER TABLE public.captions ADD CONSTRAINT captions_generation_position_key UNIQUE (generation_id, position);

-- The client may edit text/favorites, but only the server creates AI results.
REVOKE INSERT, UPDATE ON public.captions FROM authenticated;
GRANT UPDATE (text, favorite) ON public.captions TO authenticated;

-- Serialize reservations for a user so two concurrent requests cannot bypass quota.
CREATE FUNCTION public.reserve_caption_generation(p_request_id UUID, p_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_existing public.caption_generations;
  v_start TIMESTAMPTZ := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  v_used INTEGER;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::TEXT, 0));
  UPDATE public.caption_generations SET status = 'failed', completed_at = now()
    WHERE user_id = p_user_id AND status = 'pending' AND created_at < now() - INTERVAL '2 minutes';
  SELECT * INTO v_existing FROM public.caption_generations WHERE id = p_request_id;
  IF FOUND THEN
    IF v_existing.user_id <> p_user_id THEN RAISE EXCEPTION 'Request ID belongs to another account'; END IF;
    RETURN jsonb_build_object('status', v_existing.status);
  END IF;
  SELECT count(*) INTO v_used FROM public.caption_generations
    WHERE user_id = p_user_id AND created_at >= v_start AND status IN ('pending', 'succeeded');
  IF v_used >= 2 THEN
    RETURN jsonb_build_object('status', 'limit', 'remaining', 0, 'resetAt', v_start + INTERVAL '1 day');
  END IF;
  INSERT INTO public.caption_generations (id, user_id) VALUES (p_request_id, p_user_id);
  RETURN jsonb_build_object('status', 'reserved');
END;
$$;

-- All three captions and the success marker commit together, or none do.
CREATE FUNCTION public.complete_caption_generation(p_request_id UUID, p_user_id UUID, p_details JSONB, p_output JSONB)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_generation public.caption_generations;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::TEXT, 0));
  SELECT * INTO v_generation FROM public.caption_generations WHERE id = p_request_id AND user_id = p_user_id FOR UPDATE;
  IF NOT FOUND OR v_generation.status <> 'pending' OR v_generation.created_at < now() - INTERVAL '2 minutes' THEN
    RAISE EXCEPTION 'Generation reservation is no longer active';
  END IF;
  IF jsonb_typeof(p_output->'captions') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'A captions array is required';
  END IF;
  IF jsonb_array_length(p_output->'captions') <> 3
    OR (p_output->'captions'->0->>'approach') IS DISTINCT FROM 'storytelling'
    OR (p_output->'captions'->1->>'approach') IS DISTINCT FROM 'engagement'
    OR (p_output->'captions'->2->>'approach') IS DISTINCT FROM 'short_bold' THEN
    RAISE EXCEPTION 'Exactly three ordered captions are required';
  END IF;
  INSERT INTO public.captions (user_id, generation_id, position, title, text, approach, topic, tone, goal, platform, language)
  SELECT p_user_id, p_request_id, ordinal::SMALLINT, p_output->>'title', item->>'text', item->>'approach',
    p_details->>'topic', p_details->>'tone', p_details->>'goal', p_details->>'platform', p_details->>'language'
    FROM jsonb_array_elements(p_output->'captions') WITH ORDINALITY AS result(item, ordinal);
  UPDATE public.caption_generations SET status = 'succeeded', completed_at = now() WHERE id = p_request_id;
END;
$$;

CREATE FUNCTION public.get_caption_allowance()
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    'remaining', greatest(0, 2 - count(*)),
    'resetAt', (date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC') + INTERVAL '1 day'
  ) FROM public.caption_generations
  WHERE user_id = (SELECT auth.uid())
    AND created_at >= (date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')
    AND (status = 'succeeded' OR (status = 'pending' AND created_at >= now() - INTERVAL '2 minutes'));
$$;

REVOKE ALL ON FUNCTION public.reserve_caption_generation(UUID, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.complete_caption_generation(UUID, UUID, JSONB, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_caption_allowance() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reserve_caption_generation(UUID, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.complete_caption_generation(UUID, UUID, JSONB, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_caption_allowance() TO authenticated;
