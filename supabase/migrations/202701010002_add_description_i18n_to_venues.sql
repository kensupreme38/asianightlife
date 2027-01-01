-- Add per-locale venue descriptions (jsonb map: { "vi": "...", "zh": "...", "ko": "...", ... }).
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE public.venues
  ADD COLUMN IF NOT EXISTS description_i18n jsonb NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.venues.description_i18n IS 'Per-locale Markdown descriptions keyed by locale code (vi, zh, ko, ja, th, id, ru). English remains in venues.description.';

GRANT SELECT ON public.venues TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
