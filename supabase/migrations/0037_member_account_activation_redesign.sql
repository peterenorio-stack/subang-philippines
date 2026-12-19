-- 0037_member_account_activation_redesign.sql
-- Invitation-bound activation for legacy/direct members and protected self-service requests.
-- Prepared on the feature branch; do not apply to production without review.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE public.member_account_activation_invitations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE RESTRICT,
    recipient_email text NOT NULL CHECK (recipient_email = lower(btrim(recipient_email))),
    token_hash text NOT NULL UNIQUE,
    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'claimed', 'approved', 'rejected', 'revoked', 'expired')),
    created_by_person_id uuid NOT NULL REFERENCES public.people(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    claimed_auth_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    claimed_at timestamptz,
    reviewed_by_person_id uuid REFERENCES public.people(id) ON DELETE RESTRICT,
    reviewed_at timestamptz,
    review_reason text,
    CONSTRAINT member_activation_invitation_expiry_check CHECK (expires_at > created_at),
    CONSTRAINT member_activation_invitation_claim_state_check CHECK (
        (status IN ('pending', 'expired', 'revoked') AND claimed_auth_user_id IS NULL AND claimed_at IS NULL)
        OR (status IN ('claimed', 'approved', 'rejected') AND claimed_auth_user_id IS NOT NULL AND claimed_at IS NOT NULL)
    ),
    CONSTRAINT member_activation_invitation_review_state_check CHECK (
        (status IN ('pending', 'claimed', 'expired', 'revoked') AND reviewed_at IS NULL AND reviewed_by_person_id IS NULL)
        OR (status IN ('approved', 'rejected') AND reviewed_at IS NOT NULL AND reviewed_by_person_id IS NOT NULL)
    )
);

CREATE UNIQUE INDEX member_activation_one_pending_invitation_per_membership
    ON public.member_account_activation_invitations (membership_id)
    WHERE status = 'pending';

CREATE INDEX member_activation_invitation_claimed_user_idx
    ON public.member_account_activation_invitations (claimed_auth_user_id)
    WHERE claimed_auth_user_id IS NOT NULL;

ALTER TABLE public.member_account_activation_requests
    ADD COLUMN invitation_id uuid REFERENCES public.member_account_activation_invitations(id) ON DELETE RESTRICT;

CREATE UNIQUE INDEX member_account_activation_one_request_per_invitation
    ON public.member_account_activation_requests (invitation_id)
    WHERE invitation_id IS NOT NULL;

ALTER TABLE public.member_account_activation_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.member_account_activation_invitations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.member_account_activation_requests FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.member_account_activation_invitations IS
    'Private, expiring, single-use email-bound invitations for existing legacy/direct members. Access is only through authorized RPCs.';

CREATE OR REPLACE FUNCTION public.create_member_account_invitation(
    p_membership_number text,
    p_recipient_email text,
    p_expires_in_hours integer DEFAULT 72
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'extensions'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_actor_email text;
    v_hr_unit_id uuid;
    v_membership_id uuid;
    v_person_id uuid;
    v_recipient_email text := lower(btrim(COALESCE(p_recipient_email, '')));
    v_token text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
    v_invitation_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id, lower(btrim(u.email))
      INTO v_actor_person_id, v_actor_email
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
      JOIN auth.users u ON u.id = up.auth_user_id
     WHERE up.auth_user_id = auth.uid();

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT id INTO v_hr_unit_id
      FROM public.organizational_units
     WHERE code = 'DEPT-HR-MEMBERSHIP'
       AND unit_type = 'department'
       AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to issue member activation invitations.';
    END IF;

    IF v_recipient_email = '' OR v_recipient_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
        RAISE EXCEPTION 'Enter a valid recipient email address.';
    END IF;

    IF v_recipient_email = v_actor_email THEN
        RAISE EXCEPTION 'An officer cannot invite their own signed-in email as another member. Use the member account, not the HR account.';
    END IF;

    IF p_expires_in_hours IS NULL OR p_expires_in_hours < 1 OR p_expires_in_hours > 168 THEN
        RAISE EXCEPTION 'Invitation expiry must be between 1 and 168 hours.';
    END IF;

    SELECT m.id, m.person_id
      INTO v_membership_id, v_person_id
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id AND pe.is_active = TRUE
     WHERE upper(btrim(m.membership_number)) = upper(btrim(p_membership_number))
       AND m.application_id IS NULL
       AND m.status = 'active'
     FOR UPDATE OF m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'No active legacy/direct membership was found for that membership number.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.person_id = v_person_id) THEN
        RAISE EXCEPTION 'This member is already linked to a portal account.';
    END IF;

    IF EXISTS (
        SELECT 1
          FROM public.member_account_activation_requests r
         WHERE r.membership_id = v_membership_id
           AND r.status = 'pending'
    ) THEN
        RAISE EXCEPTION 'A member activation request is already pending for this membership. Review or decline that request before issuing an invitation.';
    END IF;

    WITH invalidated AS (
        UPDATE public.member_account_activation_invitations
           SET status = CASE WHEN expires_at <= now() THEN 'expired' ELSE 'revoked' END
         WHERE membership_id = v_membership_id
           AND status = 'pending'
        RETURNING id, membership_id, status
    )
    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    SELECT auth.uid(),
           'membership.account_activation_invitation_invalidated',
           'member_account_activation_invitation',
           invalidated.id,
           jsonb_build_object('membership_id', invalidated.membership_id,
                              'new_status', invalidated.status,
                              'reason', 'A replacement invitation was issued.')
      FROM invalidated;

    INSERT INTO public.member_account_activation_invitations (
        membership_id, recipient_email, token_hash, created_by_person_id, expires_at
    )
    VALUES (
        v_membership_id,
        v_recipient_email,
        encode(digest(convert_to(v_token, 'UTF8'), 'sha256'), 'hex'),
        v_actor_person_id,
        now() + make_interval(hours => p_expires_in_hours)
    )
    RETURNING id INTO v_invitation_id;

    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    VALUES (
        auth.uid(),
        'membership.account_activation_invitation_created',
        'member_account_activation_invitation',
        v_invitation_id,
        jsonb_build_object(
            'membership_id', v_membership_id,
            'person_id', v_person_id,
            'recipient_email', v_recipient_email,
            'expires_in_hours', p_expires_in_hours
        )
    );

    RETURN jsonb_build_object(
        'invitation_id', v_invitation_id,
        'token', v_token,
        'recipient_email', v_recipient_email,
        'expires_at', now() + make_interval(hours => p_expires_in_hours)
    );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_pending_member_account_invitations()
RETURNS TABLE (
    invitation_id uuid,
    membership_number text,
    full_name text,
    chapter_name text,
    recipient_email text,
    created_at timestamptz,
    expires_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_hr_unit_id uuid;
BEGIN
    SELECT up.person_id INTO v_actor_person_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
     WHERE up.auth_user_id = auth.uid();

    IF auth.uid() IS NULL OR v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT id INTO v_hr_unit_id
      FROM public.organizational_units
     WHERE code = 'DEPT-HR-MEMBERSHIP'
       AND unit_type = 'department'
       AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to view member activation invitations.';
    END IF;

    RETURN QUERY
    SELECT i.id, m.membership_number, pe.full_name, ou.name,
           i.recipient_email, i.created_at, i.expires_at
      FROM public.member_account_activation_invitations i
      JOIN public.memberships m ON m.id = i.membership_id
      JOIN public.people pe ON pe.id = m.person_id
      JOIN public.organizational_units ou ON ou.id = m.chapter_unit_id
     WHERE i.status = 'pending'
       AND i.expires_at > now()
     ORDER BY i.created_at DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.revoke_member_account_invitation(
    p_invitation_id uuid,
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
    v_invitation public.member_account_activation_invitations%ROWTYPE;
BEGIN
    SELECT up.person_id INTO v_actor_person_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
     WHERE up.auth_user_id = auth.uid();

    SELECT id INTO v_hr_unit_id
      FROM public.organizational_units
     WHERE code = 'DEPT-HR-MEMBERSHIP'
       AND unit_type = 'department'
       AND is_active = TRUE;

    IF v_actor_person_id IS NULL OR NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to revoke member activation invitations.';
    END IF;

    SELECT * INTO v_invitation
      FROM public.member_account_activation_invitations
     WHERE id = p_invitation_id
     FOR UPDATE;

    IF NOT FOUND OR v_invitation.status <> 'pending' THEN
        RAISE EXCEPTION 'This invitation is unavailable or is no longer pending.';
    END IF;

    UPDATE public.member_account_activation_invitations
       SET status = 'revoked',
           review_reason = NULLIF(btrim(p_reason), '')
     WHERE id = p_invitation_id;

    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    VALUES (auth.uid(), 'membership.account_activation_invitation_revoked',
            'member_account_activation_invitation', p_invitation_id,
            jsonb_build_object('reason', NULLIF(btrim(p_reason), '')));

    RETURN jsonb_build_object('status', 'revoked');
END;
$function$;

CREATE OR REPLACE FUNCTION public.claim_member_account_invitation(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'extensions'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_email text;
    v_confirmed_at timestamptz;
    v_invitation public.member_account_activation_invitations%ROWTYPE;
    v_membership_status text;
    v_person_active boolean;
    v_person_id uuid;
    v_request_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Please sign in using the member''s own account before accepting this invitation.';
    END IF;

    SELECT lower(btrim(email)), email_confirmed_at
      INTO v_email, v_confirmed_at
      FROM auth.users
     WHERE id = v_user_id;

    IF v_confirmed_at IS NULL OR v_email IS NULL THEN
        RAISE EXCEPTION 'Verify the invited email address before accepting this invitation.';
    END IF;

    IF p_token IS NULL OR length(p_token) < 40 THEN
        RAISE EXCEPTION 'This invitation link is invalid.';
    END IF;

    SELECT * INTO v_invitation
      FROM public.member_account_activation_invitations
     WHERE token_hash = encode(digest(convert_to(p_token, 'UTF8'), 'sha256'), 'hex')
     FOR UPDATE;

    IF NOT FOUND OR v_invitation.status <> 'pending' THEN
        RAISE EXCEPTION 'This invitation is invalid, already used, or no longer available.';
    END IF;

    IF v_invitation.expires_at <= now() THEN
        UPDATE public.member_account_activation_invitations SET status = 'expired' WHERE id = v_invitation.id;
        INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
        VALUES (v_user_id, 'membership.account_activation_invitation_expired',
                'member_account_activation_invitation', v_invitation.id,
                jsonb_build_object('membership_id', v_invitation.membership_id));
        RETURN jsonb_build_object('status', 'expired');
    END IF;

    IF v_email <> v_invitation.recipient_email THEN
        RAISE EXCEPTION 'The signed-in, verified email does not match the email address this invitation was sent to.';
    END IF;

    SELECT m.person_id, m.status, pe.is_active
      INTO v_person_id, v_membership_status, v_person_active
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id
     WHERE m.id = v_invitation.membership_id
     FOR UPDATE OF m, pe;

    IF v_person_id IS NULL OR v_membership_status <> 'active' OR v_person_active IS DISTINCT FROM TRUE THEN
        RAISE EXCEPTION 'The member record or membership is no longer active.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.person_id = v_person_id) THEN
        RAISE EXCEPTION 'This membership is already linked to another account. Contact HR/Membership.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.auth_user_id = v_user_id AND up.person_id IS NOT NULL) THEN
        RAISE EXCEPTION 'This account is already linked to a Subang member.';
    END IF;

    INSERT INTO public.member_account_activation_requests (membership_id, auth_user_id, invitation_id, requested_email)
    VALUES (v_invitation.membership_id, v_user_id, v_invitation.id, v_email)
    RETURNING id INTO v_request_id;

    UPDATE public.member_account_activation_invitations
       SET status = 'claimed',
           claimed_auth_user_id = v_user_id,
           claimed_at = now()
     WHERE id = v_invitation.id;

    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    VALUES (
        v_user_id,
        'membership.account_activation_invitation_claimed',
        'member_account_activation_invitation',
        v_invitation.id,
        jsonb_build_object('membership_id', v_invitation.membership_id, 'activation_request_id', v_request_id)
    );

    RETURN jsonb_build_object('status', 'pending_review', 'request_id', v_request_id);
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'An activation request or account link already exists. Contact HR/Membership if you need assistance.';
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_legacy_member_account_activation(p_membership_number text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_email text;
    v_confirmed_at timestamptz;
    v_actor_person_id uuid;
    v_membership_id uuid;
    v_person_id uuid;
    v_request_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Please sign in before requesting account activation.';
    END IF;

    SELECT lower(btrim(u.email)), u.email_confirmed_at, up.person_id
      INTO v_email, v_confirmed_at, v_actor_person_id
      FROM auth.users u
      LEFT JOIN public.user_profiles up ON up.auth_user_id = u.id
     WHERE u.id = v_user_id;

    IF v_confirmed_at IS NULL OR v_email IS NULL OR v_email = '' THEN
        RAISE EXCEPTION 'Please verify your email address before continuing.';
    END IF;

    IF v_actor_person_id IS NOT NULL THEN
        RAISE EXCEPTION 'This portal account is already linked to a Subang person. Sign out and use the member''s own unlinked account.';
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
        RAISE EXCEPTION 'We could not verify an active legacy or directly enrolled membership using those details.';
    END IF;

    IF EXISTS (SELECT 1 FROM public.user_profiles up WHERE up.person_id = v_person_id) THEN
        RAISE EXCEPTION 'This membership is already linked to an account. Contact HR/Membership for assistance.';
    END IF;

    INSERT INTO public.member_account_activation_requests (membership_id, auth_user_id, requested_email)
    VALUES (v_membership_id, v_user_id, v_email)
    RETURNING id INTO v_request_id;

    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    VALUES (
        v_user_id,
        'membership.account_activation_self_request',
        'member_account_activation_request',
        v_request_id,
        jsonb_build_object('membership_id', v_membership_id, 'member_person_id', v_person_id, 'verified_email', v_email)
    );

    RETURN jsonb_build_object('status', 'pending_review', 'request_id', v_request_id);
EXCEPTION
    WHEN unique_violation THEN
        RETURN jsonb_build_object('status', 'pending_review', 'message', 'An activation request is already being reviewed.');
END;
$function$;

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

    SELECT id INTO v_hr_unit_id
      FROM public.organizational_units
     WHERE code = 'DEPT-HR-MEMBERSHIP'
       AND unit_type = 'department'
       AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to review member account activation requests.';
    END IF;

    RETURN QUERY
    SELECT r.id, m.membership_number, pe.full_name, chapter.name,
           COALESCE(r.requested_email, u.email), r.requested_at
      FROM public.member_account_activation_requests r
      JOIN public.memberships m ON m.id = r.membership_id
      JOIN public.people pe ON pe.id = m.person_id
      JOIN public.organizational_units chapter ON chapter.id = m.chapter_unit_id
      JOIN auth.users u ON u.id = r.auth_user_id
     WHERE r.status = 'pending'
     ORDER BY r.requested_at ASC;
END;
$function$;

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
    v_email text;
    v_invitation public.member_account_activation_invitations%ROWTYPE;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id INTO v_actor_person_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
     WHERE up.auth_user_id = auth.uid();

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT id INTO v_hr_unit_id
      FROM public.organizational_units
     WHERE code = 'DEPT-HR-MEMBERSHIP'
       AND unit_type = 'department'
       AND is_active = TRUE;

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

    IF v_request.requested_email IS NULL THEN
        RAISE EXCEPTION 'This request predates email-binding safeguards. The account holder must withdraw and resubmit, or HR/Membership must issue a fresh invitation.';
    END IF;

    IF v_request.auth_user_id = auth.uid() THEN
        RAISE EXCEPTION 'You cannot approve or reject your own account activation request.';
    END IF;

    SELECT m.person_id, m.status, pe.is_active
      INTO v_person_id, v_membership_status, v_person_active
      FROM public.memberships m
      JOIN public.people pe ON pe.id = m.person_id
     WHERE m.id = v_request.membership_id
     FOR UPDATE OF m, pe;

    SELECT u.email, u.email_confirmed_at
      INTO v_email, v_confirmed_at
      FROM auth.users u
     WHERE u.id = v_request.auth_user_id;

    IF v_person_id IS NULL
       OR v_membership_status IS DISTINCT FROM 'active'
       OR v_person_active IS DISTINCT FROM TRUE
       OR v_confirmed_at IS NULL THEN
        RAISE EXCEPTION 'The member record and membership must remain active, and the account email must be verified before approval.';
    END IF;

    IF v_request.requested_email IS NOT NULL
       AND lower(btrim(v_email)) IS DISTINCT FROM v_request.requested_email THEN
        RAISE EXCEPTION 'The verified account email has changed since the activation request was submitted. Submit a new request or invitation.';
    END IF;

    IF v_request.invitation_id IS NOT NULL THEN
        SELECT * INTO v_invitation
          FROM public.member_account_activation_invitations
         WHERE id = v_request.invitation_id
         FOR UPDATE;

        IF NOT FOUND
           OR v_invitation.status <> 'claimed'
           OR v_invitation.claimed_auth_user_id <> v_request.auth_user_id
           OR lower(btrim(v_email)) <> v_invitation.recipient_email THEN
            RAISE EXCEPTION 'The invitation claim no longer matches the intended recipient email.';
        END IF;
    END IF;

    IF p_approve IS TRUE THEN
        PERFORM public.link_verified_member_account(v_request.auth_user_id, v_person_id);

        UPDATE public.member_account_activation_requests
           SET status = 'approved',
               reviewed_at = now(),
               reviewed_by_person_id = v_actor_person_id,
               review_reason = NULLIF(btrim(p_reason), '')
         WHERE id = p_request_id;

        IF v_request.invitation_id IS NOT NULL THEN
            UPDATE public.member_account_activation_invitations
               SET status = 'approved',
                   reviewed_at = now(),
                   reviewed_by_person_id = v_actor_person_id,
                   review_reason = NULLIF(btrim(p_reason), '')
             WHERE id = v_request.invitation_id;
        END IF;

        INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
        VALUES (auth.uid(), 'membership.account_activation_approved',
                'member_account_activation_request', p_request_id,
                jsonb_build_object('membership_id', v_request.membership_id,
                                   'member_person_id', v_person_id,
                                   'auth_user_id', v_request.auth_user_id,
                                   'invitation_id', v_request.invitation_id));

        RETURN jsonb_build_object('status', 'approved');
    END IF;

    UPDATE public.member_account_activation_requests
       SET status = 'rejected',
           reviewed_at = now(),
           reviewed_by_person_id = v_actor_person_id,
           review_reason = NULLIF(btrim(p_reason), '')
     WHERE id = p_request_id;

    IF v_request.invitation_id IS NOT NULL THEN
        UPDATE public.member_account_activation_invitations
           SET status = 'rejected',
               reviewed_at = now(),
               reviewed_by_person_id = v_actor_person_id,
               review_reason = NULLIF(btrim(p_reason), '')
         WHERE id = v_request.invitation_id;
    END IF;

    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    VALUES (auth.uid(), 'membership.account_activation_rejected',
            'member_account_activation_request', p_request_id,
            jsonb_build_object('membership_id', v_request.membership_id,
                               'auth_user_id', v_request.auth_user_id,
                               'invitation_id', v_request.invitation_id,
                               'reason', NULLIF(btrim(p_reason), '')));

    RETURN jsonb_build_object('status', 'rejected');
END;
$function$;

ALTER TABLE public.member_account_activation_requests
    ADD COLUMN requested_email text;

ALTER TABLE public.member_account_activation_requests
    ADD CONSTRAINT member_account_activation_requested_email_normalized_check
    CHECK (requested_email IS NULL OR requested_email = lower(btrim(requested_email)));

ALTER TABLE public.member_account_activation_invitations
    DROP CONSTRAINT member_activation_invitation_claim_state_check;

ALTER TABLE public.member_account_activation_invitations
    ADD CONSTRAINT member_activation_invitation_claim_state_check CHECK (
        (status IN ('pending', 'expired') AND claimed_auth_user_id IS NULL AND claimed_at IS NULL)
        OR (status IN ('claimed', 'approved', 'rejected') AND claimed_auth_user_id IS NOT NULL AND claimed_at IS NOT NULL)
        OR (
            status = 'revoked'
            AND (
                (claimed_auth_user_id IS NULL AND claimed_at IS NULL)
                OR (claimed_auth_user_id IS NOT NULL AND claimed_at IS NOT NULL)
            )
        )
    );

ALTER TABLE public.member_account_activation_requests
    ADD COLUMN cancelled_at timestamptz,
    ADD COLUMN cancelled_by_auth_user_id uuid;

ALTER TABLE public.member_account_activation_requests
    DROP CONSTRAINT member_account_activation_requests_status_check,
    DROP CONSTRAINT member_account_activation_review_state_check;

ALTER TABLE public.member_account_activation_requests
    ADD CONSTRAINT member_account_activation_requests_status_check
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    ADD CONSTRAINT member_account_activation_review_state_check CHECK (
        (
            status = 'pending'
            AND reviewed_at IS NULL AND reviewed_by_person_id IS NULL
            AND cancelled_at IS NULL AND cancelled_by_auth_user_id IS NULL
        )
        OR (
            status IN ('approved', 'rejected')
            AND reviewed_at IS NOT NULL AND reviewed_by_person_id IS NOT NULL
            AND cancelled_at IS NULL AND cancelled_by_auth_user_id IS NULL
        )
        OR (
            status = 'cancelled'
            AND reviewed_at IS NULL AND reviewed_by_person_id IS NULL
            AND cancelled_at IS NOT NULL AND cancelled_by_auth_user_id IS NOT NULL
        )
    );

CREATE OR REPLACE FUNCTION public.search_all_people_for_membership_enrollment(
    p_search text,
    p_limit integer DEFAULT 20
)
RETURNS TABLE (
    person_id uuid,
    full_name text,
    preferred_name text,
    existing_membership_number text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_national_unit_id uuid;
    v_search text;
BEGIN
    SELECT up.person_id
      INTO v_actor_person_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
     WHERE up.auth_user_id = auth.uid();

    IF auth.uid() IS NULL OR v_actor_person_id IS NULL OR NOT public.is_subang_national_executive_president() THEN
        RAISE EXCEPTION 'Only the National Executive President may search all person records for duplicate checking.';
    END IF;

    SELECT id INTO v_national_unit_id
      FROM public.organizational_units
     WHERE code = 'SUBANG-NATIONAL'
       AND unit_type = 'national'
       AND is_active = TRUE;

    IF v_national_unit_id IS NULL
       OR NOT public.has_permission('memberships.approve', v_national_unit_id) THEN
        RAISE EXCEPTION 'The required national membership approval permission is missing.';
    END IF;

    v_search := btrim(COALESCE(p_search, ''));
    IF length(v_search) < 2 THEN
        RAISE EXCEPTION 'Enter at least two characters to search.';
    END IF;
    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
        RAISE EXCEPTION 'Search limit must be between 1 and 50.';
    END IF;

    RETURN QUERY
    SELECT pe.id, pe.full_name, pe.preferred_name, m.membership_number
      FROM public.people pe
      LEFT JOIN public.memberships m ON m.person_id = pe.id
     WHERE pe.is_active = TRUE
       AND pe.full_name ILIKE '%' || v_search || '%'
     ORDER BY pe.full_name
     LIMIT p_limit;
END;
$function$;

CREATE OR REPLACE FUNCTION public.cancel_my_member_account_activation_request()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_request public.member_account_activation_requests%ROWTYPE;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT * INTO v_request
      FROM public.member_account_activation_requests
     WHERE auth_user_id = auth.uid()
       AND status = 'pending'
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'You do not have a pending activation request to cancel.';
    END IF;

    UPDATE public.member_account_activation_requests
       SET status = 'cancelled',
           cancelled_at = now(),
           cancelled_by_auth_user_id = auth.uid()
     WHERE id = v_request.id;

    IF v_request.invitation_id IS NOT NULL THEN
        UPDATE public.member_account_activation_invitations
           SET status = 'revoked',
               review_reason = 'Claim withdrawn by the invited account holder.'
         WHERE id = v_request.invitation_id
           AND status = 'claimed';
    END IF;

    INSERT INTO public.audit_logs (actor_user_id, action, target_type, target_id, details)
    VALUES (
        auth.uid(),
        'membership.account_activation_request_cancelled',
        'member_account_activation_request',
        v_request.id,
        jsonb_build_object('membership_id', v_request.membership_id, 'invitation_id', v_request.invitation_id)
    );

    RETURN jsonb_build_object('status', 'cancelled');
END;
$function$;

REVOKE ALL ON FUNCTION public.create_member_account_invitation(text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_member_account_invitation(text, text, integer) TO authenticated;
REVOKE ALL ON FUNCTION public.get_pending_member_account_invitations() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_member_account_invitations() TO authenticated;
REVOKE ALL ON FUNCTION public.revoke_member_account_invitation(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_member_account_invitation(uuid, text) TO authenticated;
REVOKE ALL ON FUNCTION public.search_all_people_for_membership_enrollment(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_all_people_for_membership_enrollment(text, integer) TO authenticated;
REVOKE ALL ON FUNCTION public.cancel_my_member_account_activation_request() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_my_member_account_activation_request() TO authenticated;
REVOKE ALL ON FUNCTION public.claim_member_account_invitation(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_member_account_invitation(text) TO authenticated;
REVOKE ALL ON FUNCTION public.request_legacy_member_account_activation(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_legacy_member_account_activation(text) TO authenticated;
REVOKE ALL ON FUNCTION public.get_pending_member_account_activations() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_member_account_activations() TO authenticated;
REVOKE ALL ON FUNCTION public.review_member_account_activation(uuid, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_member_account_activation(uuid, boolean, text) TO authenticated;

COMMIT;
