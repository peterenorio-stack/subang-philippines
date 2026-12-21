-- 0021_member_account_activation.sql
-- Secure account activation for application-based and legacy/direct members.
-- This migration is prepared for review only; it is not applied automatically.

BEGIN;

CREATE TABLE public.member_account_activation_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE RESTRICT,
    auth_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    requested_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    reviewed_by_person_id uuid REFERENCES public.people(id) ON DELETE RESTRICT,
    review_reason text,
    CONSTRAINT member_account_activation_review_state_check CHECK (
        (status = 'pending' AND reviewed_at IS NULL AND reviewed_by_person_id IS NULL)
        OR
        (status IN ('approved', 'rejected') AND reviewed_at IS NOT NULL AND reviewed_by_person_id IS NOT NULL)
    )
);

CREATE UNIQUE INDEX member_account_activation_one_pending_per_membership
    ON public.member_account_activation_requests (membership_id)
    WHERE status = 'pending';

CREATE UNIQUE INDEX member_account_activation_one_pending_per_user
    ON public.member_account_activation_requests (auth_user_id)
    WHERE status = 'pending';

ALTER TABLE public.member_account_activation_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.member_account_activation_requests FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.member_account_activation_requests IS
    'Private HR-reviewed account-linking requests for legacy or directly enrolled members. No direct client table access is granted.';

CREATE OR REPLACE FUNCTION public.link_verified_member_account(
    p_auth_user_id uuid,
    p_person_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_existing_person_id uuid;
BEGIN
    SELECT up.person_id
      INTO v_existing_person_id
      FROM public.user_profiles up
     WHERE up.auth_user_id = p_auth_user_id
     FOR UPDATE;

    IF FOUND THEN
        IF v_existing_person_id IS NOT NULL AND v_existing_person_id <> p_person_id THEN
            RAISE EXCEPTION 'This account is already linked to another person.';
        END IF;

        IF v_existing_person_id IS NULL THEN
            UPDATE public.user_profiles
               SET person_id = p_person_id,
                   updated_at = now()
             WHERE auth_user_id = p_auth_user_id;
        END IF;
    ELSE
        INSERT INTO public.user_profiles (auth_user_id, person_id)
        VALUES (p_auth_user_id, p_person_id);
    END IF;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'This membership is already linked to another account.';
END;
$function$;

REVOKE ALL ON FUNCTION public.link_verified_member_account(uuid, uuid)
    FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.activate_application_member_account(
    p_membership_number text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_email text;
    v_confirmed_at timestamptz;
    v_person_id uuid;
    v_membership_id uuid;
    v_name text;
    v_membership_number text;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Please sign in before activating your membership.';
    END IF;

    SELECT lower(btrim(u.email)), u.email_confirmed_at
      INTO v_email, v_confirmed_at
      FROM auth.users u
     WHERE u.id = v_user_id;

    IF v_confirmed_at IS NULL OR v_email IS NULL OR v_email = '' THEN
        RAISE EXCEPTION 'Please verify your email address before continuing.';
    END IF;

    SELECT m.id, m.person_id, m.membership_number, pe.full_name
      INTO v_membership_id, v_person_id, v_membership_number, v_name
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id
      JOIN public.membership_application_details mad ON mad.application_id = m.application_id
     WHERE upper(btrim(m.membership_number)) = upper(btrim(p_membership_number))
       AND m.application_id IS NOT NULL
       AND m.status = 'active'
       AND lower(btrim(COALESCE(mad.submitted_details->>'emailAddress', ''))) = v_email
       AND pe.is_active = TRUE
     FOR UPDATE OF m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'We could not verify an active application-based membership using those details. Please check your membership number or contact HR/Membership.';
    END IF;

    PERFORM public.link_verified_member_account(v_user_id, v_person_id);

    RETURN jsonb_build_object(
        'status', 'active',
        'membership_number', v_membership_number,
        'full_name', v_name
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.activate_application_member_account(text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.activate_application_member_account(text)
    TO authenticated;

CREATE OR REPLACE FUNCTION public.request_legacy_member_account_activation(
    p_membership_number text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_email text;
    v_confirmed_at timestamptz;
    v_membership_id uuid;
    v_person_id uuid;
    v_request_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Please sign in before requesting account activation.';
    END IF;

    SELECT lower(btrim(u.email)), u.email_confirmed_at
      INTO v_email, v_confirmed_at
      FROM auth.users u
     WHERE u.id = v_user_id;

    IF v_confirmed_at IS NULL OR v_email IS NULL OR v_email = '' THEN
        RAISE EXCEPTION 'Please verify your email address before continuing.';
    END IF;

    SELECT m.id, m.person_id
      INTO v_membership_id, v_person_id
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id
     WHERE upper(btrim(m.membership_number)) = upper(btrim(p_membership_number))
       AND m.application_id IS NULL
       AND m.status = 'active'
       AND pe.is_active = TRUE
     FOR UPDATE OF m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'We could not verify an active legacy or directly enrolled membership using those details. Please contact HR/Membership.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.user_profiles up
         WHERE up.person_id = v_person_id
           AND up.auth_user_id <> v_user_id
    ) THEN
        RAISE EXCEPTION 'This membership is already linked to an account. Please contact HR/Membership for assistance.';
    END IF;

    INSERT INTO public.member_account_activation_requests (membership_id, auth_user_id)
    VALUES (v_membership_id, v_user_id)
    RETURNING id INTO v_request_id;

    RETURN jsonb_build_object('status', 'pending_review', 'request_id', v_request_id);
EXCEPTION
    WHEN unique_violation THEN
        RETURN jsonb_build_object('status', 'pending_review', 'message', 'An activation request is already being reviewed.');
END;
$function$;

REVOKE ALL ON FUNCTION public.request_legacy_member_account_activation(text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_legacy_member_account_activation(text)
    TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_member_account_status()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_person_id uuid;
    v_result jsonb;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id INTO v_person_id
      FROM public.user_profiles up
     WHERE up.auth_user_id = v_user_id;

    IF v_person_id IS NOT NULL THEN
        SELECT jsonb_build_object(
            'status', CASE WHEN m.status = 'active' AND pe.is_active THEN 'active' ELSE 'membership_inactive' END,
            'membership_number', m.membership_number,
            'full_name', pe.full_name,
            'preferred_name', pe.preferred_name,
            'chapter_name', ou.name,
            'membership_status', m.status
        )
          INTO v_result
          FROM public.memberships m
          JOIN public.people pe ON pe.id = m.person_id
          JOIN public.organizational_units ou ON ou.id = m.chapter_unit_id
         WHERE m.person_id = v_person_id;

        IF v_result IS NOT NULL THEN
            RETURN v_result;
        END IF;
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.member_account_activation_requests r
         WHERE r.auth_user_id = v_user_id AND r.status = 'pending'
    ) THEN
        RETURN jsonb_build_object('status', 'pending_review');
    END IF;

    RETURN jsonb_build_object('status', 'not_linked');
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_member_account_status()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_member_account_status()
    TO authenticated;

CREATE OR REPLACE FUNCTION public.get_pending_member_account_activations()
RETURNS TABLE (
    request_id uuid,
    membership_number text,
    full_name text,
    chapter_name text,
    requested_email text,
    requested_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_hr_unit_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
          FROM public.user_profiles up
          JOIN public.people pe ON pe.id = up.person_id
         WHERE up.auth_user_id = auth.uid()
           AND pe.is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT ou.id INTO v_hr_unit_id
      FROM public.organizational_units ou
     WHERE ou.code = 'DEPT-HR-MEMBERSHIP'
       AND ou.unit_type = 'department'
       AND ou.is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to review member account activation requests.';
    END IF;

    RETURN QUERY
    SELECT r.id, m.membership_number, pe.full_name, chapter.name, u.email, r.requested_at
      FROM public.member_account_activation_requests r
      JOIN public.memberships m ON m.id = r.membership_id
      JOIN public.people pe ON pe.id = m.person_id
      JOIN public.organizational_units chapter ON chapter.id = m.chapter_unit_id
      JOIN auth.users u ON u.id = r.auth_user_id
     WHERE r.status = 'pending'
     ORDER BY r.requested_at ASC;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_pending_member_account_activations()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_member_account_activations()
    TO authenticated;

CREATE OR REPLACE FUNCTION public.review_member_account_activation(
    p_request_id uuid,
    p_approve boolean,
    p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_hr_unit_id uuid;
    v_request public.member_account_activation_requests%ROWTYPE;
    v_person_id uuid;
    v_membership_status text;
    v_person_active boolean;
    v_confirmed_at timestamptz;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id INTO v_actor_person_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id
     WHERE up.auth_user_id = auth.uid()
       AND pe.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT ou.id INTO v_hr_unit_id
      FROM public.organizational_units ou
     WHERE ou.code = 'DEPT-HR-MEMBERSHIP'
       AND ou.unit_type = 'department'
       AND ou.is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to review member account activation requests.';
    END IF;

    SELECT * INTO v_request
      FROM public.member_account_activation_requests
     WHERE id = p_request_id
     FOR UPDATE;

    IF NOT FOUND OR v_request.status <> 'pending' THEN
        RAISE EXCEPTION 'This activation request is unavailable or has already been reviewed.';
    END IF;

    IF p_approve IS TRUE THEN
        SELECT m.person_id, m.status, pe.is_active
          INTO v_person_id, v_membership_status, v_person_active
          FROM public.memberships m
          JOIN public.people pe ON pe.id = m.person_id
         WHERE m.id = v_request.membership_id
         FOR UPDATE OF m, pe;

        SELECT u.email_confirmed_at INTO v_confirmed_at
          FROM auth.users u
         WHERE u.id = v_request.auth_user_id;

        IF v_person_id IS NULL
           OR v_membership_status IS DISTINCT FROM 'active'
           OR v_person_active IS DISTINCT FROM TRUE
           OR v_confirmed_at IS NULL THEN
            RAISE EXCEPTION 'The member record and membership must remain active, and the account email must be verified before approval.';
        END IF;

        PERFORM public.link_verified_member_account(v_request.auth_user_id, v_person_id);

        UPDATE public.member_account_activation_requests
           SET status = 'approved',
               reviewed_at = now(),
               reviewed_by_person_id = v_actor_person_id,
               review_reason = NULLIF(btrim(p_reason), '')
         WHERE id = p_request_id;

        RETURN jsonb_build_object('status', 'approved');
    END IF;

    UPDATE public.member_account_activation_requests
       SET status = 'rejected',
           reviewed_at = now(),
           reviewed_by_person_id = v_actor_person_id,
           review_reason = NULLIF(btrim(p_reason), '')
     WHERE id = p_request_id;

    RETURN jsonb_build_object('status', 'rejected');
END;
$function$;

REVOKE ALL ON FUNCTION public.review_member_account_activation(uuid, boolean, text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_member_account_activation(uuid, boolean, text)
    TO authenticated;

COMMIT;
