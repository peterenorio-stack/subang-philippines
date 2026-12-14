-- 0010_public_application_abuse_protection.sql
-- Database-enforced rate limits and server-only public application submission.
-- Apply manually in Supabase SQL Editor after review.

BEGIN;

CREATE TABLE IF NOT EXISTS public.public_application_rate_limits (
    scope text NOT NULL CHECK (scope IN ('ip', 'email')),
    identifier_hash text NOT NULL CHECK (identifier_hash ~ '^[0-9a-f]{64}$'),
    window_started_at timestamptz NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (scope, identifier_hash, window_started_at)
);

ALTER TABLE public.public_application_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.public_application_rate_limits
    FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.consume_public_application_rate_limit(
    p_ip_hash text,
    p_email_hash text
)
RETURNS TABLE (
    allowed boolean,
    retry_after_seconds integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_hour timestamptz := date_trunc('hour', now());
    v_day timestamptz := date_trunc('day', now());
    v_ip_attempts integer;
    v_email_attempts integer;
    v_retry integer := 0;
BEGIN
    IF p_ip_hash IS NULL OR p_ip_hash !~ '^[0-9a-f]{64}$'
       OR p_email_hash IS NULL OR p_email_hash !~ '^[0-9a-f]{64}$' THEN
        RAISE EXCEPTION 'Invalid rate-limit identifier.';
    END IF;

    INSERT INTO public.public_application_rate_limits (
        scope, identifier_hash, window_started_at, attempts, updated_at
    )
    VALUES ('ip', p_ip_hash, v_hour, 1, now())
    ON CONFLICT (scope, identifier_hash, window_started_at)
    DO UPDATE SET
        attempts = public.public_application_rate_limits.attempts + 1,
        updated_at = now()
    RETURNING attempts INTO v_ip_attempts;

    INSERT INTO public.public_application_rate_limits (
        scope, identifier_hash, window_started_at, attempts, updated_at
    )
    VALUES ('email', p_email_hash, v_day, 1, now())
    ON CONFLICT (scope, identifier_hash, window_started_at)
    DO UPDATE SET
        attempts = public.public_application_rate_limits.attempts + 1,
        updated_at = now()
    RETURNING attempts INTO v_email_attempts;

    DELETE FROM public.public_application_rate_limits
    WHERE window_started_at < now() - interval '2 days';

    IF v_ip_attempts > 10 THEN
        v_retry := GREATEST(
            0,
            CEIL(EXTRACT(EPOCH FROM ((v_hour + interval '1 hour') - now())))::integer
        );
    END IF;

    IF v_email_attempts > 3 THEN
        v_retry := GREATEST(
            v_retry,
            CEIL(EXTRACT(EPOCH FROM ((v_day + interval '1 day') - now())))::integer
        );
    END IF;

    RETURN QUERY SELECT (v_ip_attempts <= 10 AND v_email_attempts <= 3), v_retry;
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_public_application_rate_limit(text, text)
    FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.consume_public_application_rate_limit(text, text)
    TO service_role;

-- The public-facing Next.js server route will use the service role key.
-- This prevents callers from bypassing CAPTCHA and rate limiting by invoking
-- the submission RPC directly with the public anon key.
REVOKE ALL ON FUNCTION public.submit_public_membership_application(uuid, jsonb)
    FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.submit_public_membership_application(uuid, jsonb)
    TO service_role;

COMMIT;
