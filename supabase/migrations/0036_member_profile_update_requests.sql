-- 0036_member_profile_update_requests.sql
-- Member-submitted corrections to current official profile information.
-- Original membership application and enrollment history remain unchanged.
-- Apply manually in Supabase SQL Editor only after review.

BEGIN;

CREATE TABLE public.member_profile_details (
    membership_id uuid PRIMARY KEY
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    contact_email text,
    phone_number text,
    residential_address text,
    permanent_address text,
    emergency_contact_name text,
    emergency_contact_phone text,
    emergency_contact_relationship text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT member_profile_details_email_check CHECK (
        contact_email IS NULL OR (
            length(contact_email) <= 254
            AND contact_email ~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9-]+(\.[A-Z0-9-]+)+$'
        )
    )
);

COMMENT ON TABLE public.member_profile_details IS
    'Current approved member contact details. This table is separate from immutable original application and enrollment records.';

-- Backfill only standardized application-based details. Legacy/direct enrollments
-- without an application remain blank until the member submits verified details.
INSERT INTO public.member_profile_details (
    membership_id,
    contact_email,
    phone_number,
    residential_address,
    permanent_address,
    emergency_contact_name,
    emergency_contact_phone,
    emergency_contact_relationship
)
SELECT
    m.id,
    CASE
        WHEN length(lower(btrim(COALESCE(mad.submitted_details->>'emailAddress', '')))) <= 254
         AND lower(btrim(COALESCE(mad.submitted_details->>'emailAddress', ''))) ~* '^[A-Z0-9.!#$%&''*+/=?^_\`{|}~-]+@[A-Z0-9-]+(\.[A-Z0-9-]+)+$'
        THEN lower(btrim(mad.submitted_details->>'emailAddress'))
        ELSE NULL
    END,
    NULLIF(btrim(mad.submitted_details->>'phoneNumber'), ''),
    NULLIF(btrim(mad.submitted_details->>'residentialAddress'), ''),
    NULLIF(btrim(mad.submitted_details->>'permanentAddress'), ''),
    NULLIF(btrim(mad.submitted_details->>'emergencyContactName'), ''),
    NULLIF(btrim(mad.submitted_details->>'emergencyContactPhone'), ''),
    NULLIF(btrim(mad.submitted_details->>'emergencyContactRelationship'), '')
FROM public.memberships m
LEFT JOIN public.membership_application_details mad
  ON mad.application_id = m.application_id
ON CONFLICT (membership_id) DO NOTHING;

CREATE TABLE public.member_profile_update_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    submitted_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    proposed_changes jsonb NOT NULL
        CHECK (jsonb_typeof(proposed_changes) = 'object'),
    previous_values jsonb NOT NULL
        CHECK (jsonb_typeof(previous_values) = 'object'),
    member_reason text NOT NULL
        CHECK (length(btrim(member_reason)) >= 10 AND length(member_reason) <= 2000),
    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    reviewed_by_person_id uuid REFERENCES public.people(id) ON DELETE RESTRICT,
    review_reason text,
    CONSTRAINT member_profile_update_review_state_check CHECK (
        (status = 'pending' AND reviewed_at IS NULL AND reviewed_by_person_id IS NULL AND review_reason IS NULL)
        OR
        (status IN ('approved', 'rejected')
            AND reviewed_at IS NOT NULL
            AND reviewed_by_person_id IS NOT NULL
            AND review_reason IS NOT NULL
            AND length(btrim(review_reason)) >= 10)
    )
);

CREATE UNIQUE INDEX member_profile_update_one_pending_per_membership
    ON public.member_profile_update_requests (membership_id)
    WHERE status = 'pending';

CREATE INDEX member_profile_update_requests_pending_order
    ON public.member_profile_update_requests (submitted_at, id)
    WHERE status = 'pending';

CREATE TABLE public.member_profile_update_audit (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid NOT NULL
        REFERENCES public.member_profile_update_requests(id) ON DELETE RESTRICT,
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    actor_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    event_type text NOT NULL
        CHECK (event_type IN ('submitted', 'approved', 'rejected')),
    previous_values jsonb NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(previous_values) = 'object'),
    resulting_values jsonb NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(resulting_values) = 'object'),
    reason text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.member_profile_update_audit IS
    'Append-only audit of member profile correction requests and review decisions.';

CREATE OR REPLACE FUNCTION public.prevent_member_profile_update_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
    RAISE EXCEPTION 'Member profile update audit records are immutable.';
END;
$function$;

CREATE TRIGGER member_profile_update_audit_immutable_update_delete
BEFORE UPDATE OR DELETE ON public.member_profile_update_audit
FOR EACH ROW
EXECUTE FUNCTION public.prevent_member_profile_update_audit_mutation();

CREATE TRIGGER member_profile_update_audit_immutable_truncate
BEFORE TRUNCATE ON public.member_profile_update_audit
FOR EACH STATEMENT
EXECUTE FUNCTION public.prevent_member_profile_update_audit_mutation();

ALTER TABLE public.member_profile_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_profile_update_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_profile_update_audit ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.member_profile_details FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.member_profile_update_requests FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.member_profile_update_audit FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_member_profile()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_profile jsonb;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT jsonb_build_object(
        'membership_id', m.id,
        'membership_number', m.membership_number,
        'full_name', pe.full_name,
        'preferred_name', pe.preferred_name,
        'contact_email', d.contact_email,
        'phone_number', d.phone_number,
        'residential_address', d.residential_address,
        'permanent_address', d.permanent_address,
        'emergency_contact_name', d.emergency_contact_name,
        'emergency_contact_phone', d.emergency_contact_phone,
        'emergency_contact_relationship', d.emergency_contact_relationship
    )
    INTO v_profile
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
    JOIN public.memberships m ON m.person_id = pe.id AND m.status = 'active'
    LEFT JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE up.auth_user_id = auth.uid()
    LIMIT 1;

    IF v_profile IS NULL THEN
        RAISE EXCEPTION 'An active linked member account is required.';
    END IF;

    RETURN v_profile;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_my_member_profile_update_requests()
RETURNS TABLE (
    request_id uuid,
    proposed_changes jsonb,
    previous_values jsonb,
    member_reason text,
    status text,
    submitted_at timestamptz,
    reviewed_at timestamptz,
    review_reason text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_person_id uuid;
    v_membership_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT pe.id, m.id
      INTO v_person_id, v_membership_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
      JOIN public.memberships m ON m.person_id = pe.id AND m.status = 'active'
     WHERE up.auth_user_id = auth.uid()
     LIMIT 1;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active linked member account is required.';
    END IF;

    RETURN QUERY
    SELECT r.id, r.proposed_changes, r.previous_values, r.member_reason,
           r.status, r.submitted_at, r.reviewed_at, r.review_reason
      FROM public.member_profile_update_requests r
     WHERE r.membership_id = v_membership_id
     ORDER BY r.submitted_at DESC, r.id DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.submit_member_profile_update_request(
    p_changes jsonb,
    p_reason text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_person_id uuid;
    v_membership_id uuid;
    v_full_name text;
    v_preferred_name text;
    v_current jsonb;
    v_previous jsonb := '{}'::jsonb;
    v_proposed jsonb := '{}'::jsonb;
    v_key text;
    v_value text;
    v_request_id uuid;
    v_allowed text[] := ARRAY[
        'full_name', 'preferred_name', 'contact_email', 'phone_number',
        'residential_address', 'permanent_address', 'emergency_contact_name',
        'emergency_contact_phone', 'emergency_contact_relationship'
    ];
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT pe.id, m.id, pe.full_name, pe.preferred_name
      INTO v_person_id, v_membership_id, v_full_name, v_preferred_name
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
      JOIN public.memberships m ON m.person_id = pe.id AND m.status = 'active'
     WHERE up.auth_user_id = auth.uid()
     FOR UPDATE OF pe, m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active linked member account is required.';
    END IF;

    IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object'
       OR p_changes = '{}'::jsonb OR length(p_changes::text) > 12000 THEN
        RAISE EXCEPTION 'Provide one or more valid profile changes.';
    END IF;

    IF p_reason IS NULL OR length(btrim(p_reason)) < 10 OR length(p_reason) > 2000 THEN
        RAISE EXCEPTION 'Please provide a reason of at least 10 characters.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM jsonb_object_keys(p_changes) AS k
        WHERE NOT (k = ANY(v_allowed))
    ) THEN
        RAISE EXCEPTION 'The request contains an unsupported profile field.';
    END IF;

    INSERT INTO public.member_profile_details (membership_id)
    VALUES (v_membership_id)
    ON CONFLICT (membership_id) DO NOTHING;

    PERFORM 1
    FROM public.people pe
    JOIN public.memberships m ON m.person_id = pe.id
    JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE m.id = v_membership_id
    FOR UPDATE OF pe, d;

    SELECT jsonb_build_object(
        'full_name', pe.full_name,
        'preferred_name', pe.preferred_name,
        'contact_email', d.contact_email,
        'phone_number', d.phone_number,
        'residential_address', d.residential_address,
        'permanent_address', d.permanent_address,
        'emergency_contact_name', d.emergency_contact_name,
        'emergency_contact_phone', d.emergency_contact_phone,
        'emergency_contact_relationship', d.emergency_contact_relationship
    )
    INTO v_current
    FROM public.people pe
    JOIN public.memberships m ON m.person_id = pe.id
    JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE m.id = v_membership_id;

    FOR v_key, v_value IN
        SELECT key, value #>> '{}'
        FROM jsonb_each(p_changes)
    LOOP
        IF jsonb_typeof(p_changes->v_key) <> 'string' THEN
            RAISE EXCEPTION 'Every proposed profile value must be text.';
        END IF;

        v_value := btrim(COALESCE(v_value, ''));

        IF v_value = '' THEN
            RAISE EXCEPTION 'Blank values are not accepted. Contact HR/Membership if a field must be cleared.';
        END IF;

        IF length(v_value) > CASE
            WHEN v_key IN ('full_name', 'preferred_name', 'emergency_contact_name') THEN 200
            WHEN v_key = 'contact_email' THEN 254
            WHEN v_key IN ('phone_number', 'emergency_contact_phone') THEN 40
            WHEN v_key = 'emergency_contact_relationship' THEN 100
            ELSE 1000
        END THEN
            RAISE EXCEPTION 'The proposed value for % is too long.', v_key;
        END IF;

        IF v_key = 'contact_email'
           AND v_value !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9-]+(\.[A-Z0-9-]+)+$' THEN
            RAISE EXCEPTION 'Please provide a valid contact email address.';
        END IF;

        IF v_current->>v_key IS NOT DISTINCT FROM v_value THEN
            CONTINUE;
        END IF;

        v_previous := v_previous || jsonb_build_object(v_key, v_current->v_key);
        v_proposed := v_proposed || jsonb_build_object(v_key, v_value);
    END LOOP;

    IF v_previous = '{}'::jsonb THEN
        RAISE EXCEPTION 'The proposed values do not contain any changes.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.member_profile_update_requests
        WHERE membership_id = v_membership_id AND status = 'pending'
    ) THEN
        RAISE EXCEPTION 'You already have a pending profile update request.';
    END IF;

    INSERT INTO public.member_profile_update_requests (
        membership_id, submitted_by_person_id, proposed_changes,
        previous_values, member_reason
    )
    VALUES (
        v_membership_id, v_person_id, v_proposed, v_previous, btrim(p_reason)
    )
    RETURNING id INTO v_request_id;

    INSERT INTO public.member_profile_update_audit (
        request_id, membership_id, actor_person_id, event_type,
        previous_values, resulting_values, reason
    )
    VALUES (
        v_request_id, v_membership_id, v_person_id, 'submitted',
        v_previous, v_proposed, btrim(p_reason)
    );

    RETURN v_request_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_pending_member_profile_update_requests()
RETURNS TABLE (
    request_id uuid,
    membership_id uuid,
    membership_number text,
    member_name text,
    proposed_changes jsonb,
    previous_values jsonb,
    member_reason text,
    submitted_at timestamptz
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
        SELECT 1 FROM public.user_profiles up
        JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
        WHERE up.auth_user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT id INTO v_hr_unit_id
    FROM public.organizational_units
    WHERE code = 'DEPT-HR-MEMBERSHIP' AND unit_type = 'department' AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'Only authorized national HR/Membership reviewers or the Executive President may review profile update requests.';
    END IF;

    RETURN QUERY
    SELECT r.id, m.id, m.membership_number, pe.full_name,
           r.proposed_changes, r.previous_values, r.member_reason, r.submitted_at
    FROM public.member_profile_update_requests r
    JOIN public.memberships m ON m.id = r.membership_id
    JOIN public.people pe ON pe.id = m.person_id
    WHERE r.status = 'pending'
    ORDER BY r.submitted_at, r.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_member_profile_update_request(
    p_request_id uuid,
    p_approve boolean,
    p_reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_hr_unit_id uuid;
    v_request public.member_profile_update_requests%ROWTYPE;
    v_membership_id uuid;
    v_current jsonb;
    v_key text;
    v_value text;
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
    WHERE code = 'DEPT-HR-MEMBERSHIP' AND unit_type = 'department' AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to review member profile update requests.';
    END IF;

    IF p_request_id IS NULL OR p_approve IS NULL
       OR p_reason IS NULL OR length(btrim(p_reason)) < 10 OR length(p_reason) > 2000 THEN
        RAISE EXCEPTION 'A request, decision, and review reason of at least 10 characters are required.';
    END IF;

    SELECT * INTO v_request
    FROM public.member_profile_update_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND OR v_request.status <> 'pending' THEN
        RAISE EXCEPTION 'This profile update request is unavailable or has already been reviewed.';
    END IF;

    IF v_request.submitted_by_person_id = v_actor_person_id THEN
        RAISE EXCEPTION 'You cannot review your own profile update request.';
    END IF;

    SELECT m.id INTO v_membership_id
    FROM public.memberships m
    WHERE m.id = v_request.membership_id AND m.status = 'active'
    FOR UPDATE;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'The member is no longer active. The request cannot be approved or rejected.';
    END IF;

    INSERT INTO public.member_profile_details (membership_id)
    VALUES (v_membership_id)
    ON CONFLICT (membership_id) DO NOTHING;

    PERFORM 1
    FROM public.people pe
    JOIN public.memberships m ON m.person_id = pe.id
    JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE m.id = v_membership_id
    FOR UPDATE OF pe, d;

    SELECT jsonb_build_object(
        'full_name', pe.full_name,
        'preferred_name', pe.preferred_name,
        'contact_email', d.contact_email,
        'phone_number', d.phone_number,
        'residential_address', d.residential_address,
        'permanent_address', d.permanent_address,
        'emergency_contact_name', d.emergency_contact_name,
        'emergency_contact_phone', d.emergency_contact_phone,
        'emergency_contact_relationship', d.emergency_contact_relationship
    )
    INTO v_current
    FROM public.memberships m
    JOIN public.people pe ON pe.id = m.person_id
    JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE m.id = v_membership_id;

    -- Compare only fields included in this request. Unrelated profile edits
    -- should not invalidate this request, but changed requested fields must.
    IF EXISTS (
        SELECT 1
        FROM jsonb_each(v_request.previous_values) AS old_field(key, value)
        WHERE v_current->old_field.key IS DISTINCT FROM old_field.value
    ) THEN
        RAISE EXCEPTION 'One or more requested profile fields have changed since submission. Do not approve this outdated request; ask the member to submit a new request.';
    END IF;

    IF p_approve THEN
        FOR v_key, v_value IN
            SELECT key, value #>> '{}'
            FROM jsonb_each(v_request.proposed_changes)
        LOOP
            IF v_key = 'full_name' THEN
                UPDATE public.people SET full_name = btrim(v_value) WHERE id = (
                    SELECT person_id FROM public.memberships WHERE id = v_membership_id
                );
            ELSIF v_key = 'preferred_name' THEN
                UPDATE public.people SET preferred_name = NULLIF(btrim(v_value), '') WHERE id = (
                    SELECT person_id FROM public.memberships WHERE id = v_membership_id
                );
            ELSE
                EXECUTE format(
                    'UPDATE public.member_profile_details SET %I = $1, updated_at = now() WHERE membership_id = $2',
                    v_key
                ) USING btrim(v_value), v_membership_id;
            END IF;
        END LOOP;
    END IF;

    UPDATE public.member_profile_update_requests
       SET status = CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,
           reviewed_at = now(),
           reviewed_by_person_id = v_actor_person_id,
           review_reason = btrim(p_reason)
     WHERE id = p_request_id;

    INSERT INTO public.member_profile_update_audit (
        request_id, membership_id, actor_person_id, event_type,
        previous_values, resulting_values, reason
    )
    VALUES (
        p_request_id,
        v_membership_id,
        v_actor_person_id,
        CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,
        v_request.previous_values,
        CASE WHEN p_approve THEN v_request.proposed_changes ELSE '{}'::jsonb END,
        btrim(p_reason)
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_member_profile() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_my_member_profile_update_requests() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_member_profile_update_request(jsonb, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_pending_member_profile_update_requests() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.review_member_profile_update_request(uuid, boolean, text) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_my_member_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_member_profile_update_requests() TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_member_profile_update_request(jsonb, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_member_profile_update_requests() TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_member_profile_update_request(uuid, boolean, text) TO authenticated;

COMMIT;

         AND length(btrim(mad.submitted_details->>'emailAddress')) <= 254
        THEN lower(btrim(mad.submitted_details->>'emailAddress'))
        ELSE NULL
    END,
    NULLIF(btrim(mad.submitted_details->>'phoneNumber'), ''),
    NULLIF(btrim(mad.submitted_details->>'residentialAddress'), ''),
    NULLIF(btrim(mad.submitted_details->>'permanentAddress'), ''),
    NULLIF(btrim(mad.submitted_details->>'emergencyContactName'), ''),
    NULLIF(btrim(mad.submitted_details->>'emergencyContactPhone'), ''),
    NULLIF(btrim(mad.submitted_details->>'emergencyContactRelationship'), '')
FROM public.memberships m
LEFT JOIN public.membership_application_details mad
  ON mad.application_id = m.application_id
ON CONFLICT (membership_id) DO NOTHING;

CREATE TABLE public.member_profile_update_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    submitted_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    proposed_changes jsonb NOT NULL
        CHECK (jsonb_typeof(proposed_changes) = 'object'),
    previous_values jsonb NOT NULL
        CHECK (jsonb_typeof(previous_values) = 'object'),
    member_reason text NOT NULL
        CHECK (length(btrim(member_reason)) >= 10 AND length(member_reason) <= 2000),
    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    reviewed_by_person_id uuid REFERENCES public.people(id) ON DELETE RESTRICT,
    review_reason text,
    CONSTRAINT member_profile_update_review_state_check CHECK (
        (status = 'pending' AND reviewed_at IS NULL AND reviewed_by_person_id IS NULL AND review_reason IS NULL)
        OR
        (status IN ('approved', 'rejected')
            AND reviewed_at IS NOT NULL
            AND reviewed_by_person_id IS NOT NULL
            AND review_reason IS NOT NULL
            AND length(btrim(review_reason)) >= 10)
    )
);

CREATE UNIQUE INDEX member_profile_update_one_pending_per_membership
    ON public.member_profile_update_requests (membership_id)
    WHERE status = 'pending';

CREATE INDEX member_profile_update_requests_pending_order
    ON public.member_profile_update_requests (submitted_at, id)
    WHERE status = 'pending';

CREATE TABLE public.member_profile_update_audit (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid NOT NULL
        REFERENCES public.member_profile_update_requests(id) ON DELETE RESTRICT,
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    actor_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    event_type text NOT NULL
        CHECK (event_type IN ('submitted', 'approved', 'rejected')),
    previous_values jsonb NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(previous_values) = 'object'),
    resulting_values jsonb NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(resulting_values) = 'object'),
    reason text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.member_profile_update_audit IS
    'Append-only audit of member profile correction requests and review decisions.';

CREATE OR REPLACE FUNCTION public.prevent_member_profile_update_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
    RAISE EXCEPTION 'Member profile update audit records are immutable.';
END;
$function$;

CREATE TRIGGER member_profile_update_audit_immutable_update_delete
BEFORE UPDATE OR DELETE ON public.member_profile_update_audit
FOR EACH ROW
EXECUTE FUNCTION public.prevent_member_profile_update_audit_mutation();

CREATE TRIGGER member_profile_update_audit_immutable_truncate
BEFORE TRUNCATE ON public.member_profile_update_audit
FOR EACH STATEMENT
EXECUTE FUNCTION public.prevent_member_profile_update_audit_mutation();

ALTER TABLE public.member_profile_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_profile_update_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_profile_update_audit ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.member_profile_details FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.member_profile_update_requests FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.member_profile_update_audit FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_member_profile()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_profile jsonb;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT jsonb_build_object(
        'membership_id', m.id,
        'membership_number', m.membership_number,
        'full_name', pe.full_name,
        'preferred_name', pe.preferred_name,
        'contact_email', d.contact_email,
        'phone_number', d.phone_number,
        'residential_address', d.residential_address,
        'permanent_address', d.permanent_address,
        'emergency_contact_name', d.emergency_contact_name,
        'emergency_contact_phone', d.emergency_contact_phone,
        'emergency_contact_relationship', d.emergency_contact_relationship
    )
    INTO v_profile
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
    JOIN public.memberships m ON m.person_id = pe.id AND m.status = 'active'
    LEFT JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE up.auth_user_id = auth.uid()
    LIMIT 1;

    IF v_profile IS NULL THEN
        RAISE EXCEPTION 'An active linked member account is required.';
    END IF;

    RETURN v_profile;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_my_member_profile_update_requests()
RETURNS TABLE (
    request_id uuid,
    proposed_changes jsonb,
    previous_values jsonb,
    member_reason text,
    status text,
    submitted_at timestamptz,
    reviewed_at timestamptz,
    review_reason text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_person_id uuid;
    v_membership_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT pe.id, m.id
      INTO v_person_id, v_membership_id
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
      JOIN public.memberships m ON m.person_id = pe.id AND m.status = 'active'
     WHERE up.auth_user_id = auth.uid()
     LIMIT 1;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active linked member account is required.';
    END IF;

    RETURN QUERY
    SELECT r.id, r.proposed_changes, r.previous_values, r.member_reason,
           r.status, r.submitted_at, r.reviewed_at, r.review_reason
      FROM public.member_profile_update_requests r
     WHERE r.membership_id = v_membership_id
     ORDER BY r.submitted_at DESC, r.id DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.submit_member_profile_update_request(
    p_changes jsonb,
    p_reason text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_person_id uuid;
    v_membership_id uuid;
    v_full_name text;
    v_preferred_name text;
    v_current jsonb;
    v_previous jsonb := '{}'::jsonb;
    v_proposed jsonb := '{}'::jsonb;
    v_key text;
    v_value text;
    v_request_id uuid;
    v_allowed text[] := ARRAY[
        'full_name', 'preferred_name', 'contact_email', 'phone_number',
        'residential_address', 'permanent_address', 'emergency_contact_name',
        'emergency_contact_phone', 'emergency_contact_relationship'
    ];
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT pe.id, m.id, pe.full_name, pe.preferred_name
      INTO v_person_id, v_membership_id, v_full_name, v_preferred_name
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
      JOIN public.memberships m ON m.person_id = pe.id AND m.status = 'active'
     WHERE up.auth_user_id = auth.uid()
     FOR UPDATE OF pe, m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active linked member account is required.';
    END IF;

    IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object'
       OR p_changes = '{}'::jsonb OR length(p_changes::text) > 12000 THEN
        RAISE EXCEPTION 'Provide one or more valid profile changes.';
    END IF;

    IF p_reason IS NULL OR length(btrim(p_reason)) < 10 OR length(p_reason) > 2000 THEN
        RAISE EXCEPTION 'Please provide a reason of at least 10 characters.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM jsonb_object_keys(p_changes) AS k
        WHERE NOT (k = ANY(v_allowed))
    ) THEN
        RAISE EXCEPTION 'The request contains an unsupported profile field.';
    END IF;

    INSERT INTO public.member_profile_details (membership_id)
    VALUES (v_membership_id)
    ON CONFLICT (membership_id) DO NOTHING;

    SELECT jsonb_build_object(
        'full_name', pe.full_name,
        'preferred_name', pe.preferred_name,
        'contact_email', d.contact_email,
        'phone_number', d.phone_number,
        'residential_address', d.residential_address,
        'permanent_address', d.permanent_address,
        'emergency_contact_name', d.emergency_contact_name,
        'emergency_contact_phone', d.emergency_contact_phone,
        'emergency_contact_relationship', d.emergency_contact_relationship
    )
    INTO v_current
    FROM public.people pe
    JOIN public.memberships m ON m.person_id = pe.id
    JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE m.id = v_membership_id
    FOR UPDATE OF pe, d;

    FOR v_key, v_value IN
        SELECT key, value #>> '{}'
        FROM jsonb_each(p_changes)
    LOOP
        IF jsonb_typeof(p_changes->v_key) <> 'string' THEN
            RAISE EXCEPTION 'Every proposed profile value must be text.';
        END IF;

        v_value := btrim(COALESCE(v_value, ''));

        IF v_value = '' THEN
            RAISE EXCEPTION 'Blank values are not accepted. Contact HR/Membership if a field must be cleared.';
        END IF;

        IF length(v_value) > CASE
            WHEN v_key IN ('full_name', 'preferred_name', 'emergency_contact_name') THEN 200
            WHEN v_key = 'contact_email' THEN 254
            WHEN v_key IN ('phone_number', 'emergency_contact_phone') THEN 40
            WHEN v_key = 'emergency_contact_relationship' THEN 100
            ELSE 1000
        END THEN
            RAISE EXCEPTION 'The proposed value for % is too long.', v_key;
        END IF;

        IF v_key = 'contact_email'
           AND v_value !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9-]+(\.[A-Z0-9-]+)+$' THEN
            RAISE EXCEPTION 'Please provide a valid contact email address.';
        END IF;

        IF v_current->>v_key IS NOT DISTINCT FROM v_value THEN
            CONTINUE;
        END IF;

        v_previous := v_previous || jsonb_build_object(v_key, v_current->v_key);
        v_proposed := v_proposed || jsonb_build_object(v_key, v_value);
    END LOOP;

    IF v_previous = '{}'::jsonb THEN
        RAISE EXCEPTION 'The proposed values do not contain any changes.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.member_profile_update_requests
        WHERE membership_id = v_membership_id AND status = 'pending'
    ) THEN
        RAISE EXCEPTION 'You already have a pending profile update request.';
    END IF;

    INSERT INTO public.member_profile_update_requests (
        membership_id, submitted_by_person_id, proposed_changes,
        previous_values, member_reason
    )
    VALUES (
        v_membership_id, v_person_id, v_proposed, v_previous, btrim(p_reason)
    )
    RETURNING id INTO v_request_id;

    INSERT INTO public.member_profile_update_audit (
        request_id, membership_id, actor_person_id, event_type,
        previous_values, resulting_values, reason
    )
    VALUES (
        v_request_id, v_membership_id, v_person_id, 'submitted',
        v_previous, v_proposed, btrim(p_reason)
    );

    RETURN v_request_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_pending_member_profile_update_requests()
RETURNS TABLE (
    request_id uuid,
    membership_id uuid,
    membership_number text,
    member_name text,
    proposed_changes jsonb,
    previous_values jsonb,
    member_reason text,
    submitted_at timestamptz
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
        SELECT 1 FROM public.user_profiles up
        JOIN public.people pe ON pe.id = up.person_id AND pe.is_active = TRUE
        WHERE up.auth_user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT id INTO v_hr_unit_id
    FROM public.organizational_units
    WHERE code = 'DEPT-HR-MEMBERSHIP' AND unit_type = 'department' AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'Only authorized national HR/Membership reviewers or the Executive President may review profile update requests.';
    END IF;

    RETURN QUERY
    SELECT r.id, m.id, m.membership_number, pe.full_name,
           r.proposed_changes, r.previous_values, r.member_reason, r.submitted_at
    FROM public.member_profile_update_requests r
    JOIN public.memberships m ON m.id = r.membership_id
    JOIN public.people pe ON pe.id = m.person_id
    WHERE r.status = 'pending'
    ORDER BY r.submitted_at, r.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.review_member_profile_update_request(
    p_request_id uuid,
    p_approve boolean,
    p_reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_hr_unit_id uuid;
    v_request public.member_profile_update_requests%ROWTYPE;
    v_membership_id uuid;
    v_current jsonb;
    v_key text;
    v_value text;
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
    WHERE code = 'DEPT-HR-MEMBERSHIP' AND unit_type = 'department' AND is_active = TRUE;

    IF NOT (
        public.is_subang_national_executive_president()
        OR (v_hr_unit_id IS NOT NULL AND COALESCE(public.has_permission('membership_applications.view', v_hr_unit_id), FALSE))
    ) THEN
        RAISE EXCEPTION 'You are not authorized to review member profile update requests.';
    END IF;

    IF p_request_id IS NULL OR p_approve IS NULL
       OR p_reason IS NULL OR length(btrim(p_reason)) < 10 OR length(p_reason) > 2000 THEN
        RAISE EXCEPTION 'A request, decision, and review reason of at least 10 characters are required.';
    END IF;

    SELECT * INTO v_request
    FROM public.member_profile_update_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND OR v_request.status <> 'pending' THEN
        RAISE EXCEPTION 'This profile update request is unavailable or has already been reviewed.';
    END IF;

    IF v_request.submitted_by_person_id = v_actor_person_id THEN
        RAISE EXCEPTION 'You cannot review your own profile update request.';
    END IF;

    SELECT m.id INTO v_membership_id
    FROM public.memberships m
    WHERE m.id = v_request.membership_id AND m.status = 'active'
    FOR UPDATE;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'The member is no longer active. The request cannot be approved or rejected.';
    END IF;

    INSERT INTO public.member_profile_details (membership_id)
    VALUES (v_membership_id)
    ON CONFLICT (membership_id) DO NOTHING;

    SELECT jsonb_build_object(
        'full_name', pe.full_name,
        'preferred_name', pe.preferred_name,
        'contact_email', d.contact_email,
        'phone_number', d.phone_number,
        'residential_address', d.residential_address,
        'permanent_address', d.permanent_address,
        'emergency_contact_name', d.emergency_contact_name,
        'emergency_contact_phone', d.emergency_contact_phone,
        'emergency_contact_relationship', d.emergency_contact_relationship
    )
    INTO v_current
    FROM public.memberships m
    JOIN public.people pe ON pe.id = m.person_id
    JOIN public.member_profile_details d ON d.membership_id = m.id
    WHERE m.id = v_membership_id
    FOR UPDATE OF pe, d;

    IF v_current IS DISTINCT FROM (
        v_current - ARRAY(SELECT jsonb_object_keys(v_request.proposed_changes))
        || v_request.previous_values
    ) THEN
        RAISE EXCEPTION 'The member profile has changed since this request was submitted. Do not approve this outdated request; ask the member to submit a new request.';
    END IF;

    IF p_approve THEN
        FOR v_key, v_value IN
            SELECT key, value #>> '{}'
            FROM jsonb_each(v_request.proposed_changes)
        LOOP
            IF v_key = 'full_name' THEN
                UPDATE public.people SET full_name = btrim(v_value) WHERE id = (
                    SELECT person_id FROM public.memberships WHERE id = v_membership_id
                );
            ELSIF v_key = 'preferred_name' THEN
                UPDATE public.people SET preferred_name = NULLIF(btrim(v_value), '') WHERE id = (
                    SELECT person_id FROM public.memberships WHERE id = v_membership_id
                );
            ELSE
                EXECUTE format(
                    'UPDATE public.member_profile_details SET %I = $1, updated_at = now() WHERE membership_id = $2',
                    v_key
                ) USING btrim(v_value), v_membership_id;
            END IF;
        END LOOP;
    END IF;

    UPDATE public.member_profile_update_requests
       SET status = CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,
           reviewed_at = now(),
           reviewed_by_person_id = v_actor_person_id,
           review_reason = btrim(p_reason)
     WHERE id = p_request_id;

    INSERT INTO public.member_profile_update_audit (
        request_id, membership_id, actor_person_id, event_type,
        previous_values, resulting_values, reason
    )
    VALUES (
        p_request_id,
        v_membership_id,
        v_actor_person_id,
        CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,
        v_request.previous_values,
        CASE WHEN p_approve THEN v_request.proposed_changes ELSE '{}'::jsonb END,
        btrim(p_reason)
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_member_profile() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_my_member_profile_update_requests() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_member_profile_update_request(jsonb, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_pending_member_profile_update_requests() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.review_member_profile_update_request(uuid, boolean, text) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_my_member_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_member_profile_update_requests() TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_member_profile_update_request(jsonb, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_member_profile_update_requests() TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_member_profile_update_request(uuid, boolean, text) TO authenticated;

COMMIT;
