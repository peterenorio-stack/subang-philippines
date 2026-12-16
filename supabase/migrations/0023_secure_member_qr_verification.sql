-- 0023_secure_member_qr_verification.sql
-- Private random QR credentials and a minimal public membership-status verifier.
-- Prepared for review; do not apply to the live database without approval.
BEGIN;
CREATE TABLE public.member_qr_credentials (
    membership_id uuid PRIMARY KEY REFERENCES public.memberships(id) ON DELETE RESTRICT,
    token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    issued_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz,
    revoked_by_person_id uuid REFERENCES public.people(id) ON DELETE RESTRICT,
    revocation_reason text,
    CONSTRAINT member_qr_revocation_state_check CHECK (
        (revoked_at IS NULL AND revoked_by_person_id IS NULL AND revocation_reason IS NULL)
        OR
        (revoked_at IS NOT NULL AND revoked_by_person_id IS NOT NULL)
    )
);
ALTER TABLE public.member_qr_credentials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.member_qr_credentials FROM PUBLIC, anon, authenticated;
COMMENT ON TABLE public.member_qr_credentials IS
    'Private random QR tokens for public membership-status verification. Tokens are not attendance records or proof of identity.';

CREATE OR REPLACE FUNCTION public.get_my_member_qr_token()
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_person_id uuid;
    v_membership_id uuid;
    v_token uuid;
    v_revoked_at timestamptz;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;
    SELECT up.person_id INTO v_person_id
      FROM public.user_profiles up
     WHERE up.auth_user_id = v_user_id;
    IF v_person_id IS NULL THEN
        RAISE EXCEPTION 'No member profile is linked to this account.';
    END IF;
    SELECT m.id INTO v_membership_id
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id
     WHERE m.person_id = v_person_id
       AND m.status = 'active'
       AND pe.is_active = true;
    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active membership is required.';
    END IF;
    INSERT INTO public.member_qr_credentials (membership_id)
    VALUES (v_membership_id)
    ON CONFLICT (membership_id) DO NOTHING;
    SELECT c.token, c.revoked_at INTO v_token, v_revoked_at
      FROM public.member_qr_credentials c
     WHERE c.membership_id = v_membership_id;
    IF v_revoked_at IS NOT NULL THEN
        RAISE EXCEPTION 'Your membership QR credential has been revoked. Please reissue it.';
    END IF;
    RETURN v_token::text;
END;
$function$;
REVOKE ALL ON FUNCTION public.get_my_member_qr_token() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_member_qr_token() TO authenticated;


CREATE OR REPLACE FUNCTION public.rotate_my_member_qr_token()
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_person_id uuid;
    v_membership_id uuid;
    v_token uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id INTO v_person_id
      FROM public.user_profiles up
     WHERE up.auth_user_id = v_user_id;

    IF v_person_id IS NULL THEN
        RAISE EXCEPTION 'No member profile is linked to this account.';
    END IF;

    SELECT m.id INTO v_membership_id
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id
     WHERE m.person_id = v_person_id
       AND m.status = 'active'
       AND pe.is_active = true
     FOR UPDATE OF m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active membership is required.';
    END IF;

    INSERT INTO public.member_qr_credentials (membership_id)
    VALUES (v_membership_id)
    ON CONFLICT (membership_id) DO NOTHING;

    UPDATE public.member_qr_credentials
       SET token = gen_random_uuid(),
           issued_at = now(),
           revoked_at = NULL,
           revoked_by_person_id = NULL,
           revocation_reason = NULL
     WHERE membership_id = v_membership_id
    RETURNING token INTO v_token;

    RETURN v_token::text;
END;
$function$;

REVOKE ALL ON FUNCTION public.rotate_my_member_qr_token() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rotate_my_member_qr_token() TO authenticated;

CREATE OR REPLACE FUNCTION public.verify_member_qr_token(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_result jsonb;
BEGIN
    IF p_token IS NULL OR p_token !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
        RETURN jsonb_build_object('valid', false, 'status', 'not_found');
    END IF;
    SELECT CASE
        WHEN m.status = 'active' AND pe.is_active = true THEN
            jsonb_build_object(
                'valid', true,
                'status', 'active',
                'membership_number', m.membership_number,
                'member_name', COALESCE(NULLIF(pe.preferred_name, ''), pe.full_name),
                'chapter_name', ou.name
            )
        ELSE jsonb_build_object('valid', false, 'status', 'inactive')
    END
      INTO v_result
      FROM public.member_qr_credentials c
      JOIN public.memberships m ON m.id = c.membership_id
      JOIN public.people pe ON pe.id = m.person_id
      JOIN public.organizational_units ou ON ou.id = m.chapter_unit_id
     WHERE c.token = p_token::uuid
       AND c.revoked_at IS NULL;
    RETURN COALESCE(v_result, jsonb_build_object('valid', false, 'status', 'not_found'));
END;
$function$;
REVOKE ALL ON FUNCTION public.verify_member_qr_token(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_member_qr_token(text) TO anon, authenticated;
COMMIT;
