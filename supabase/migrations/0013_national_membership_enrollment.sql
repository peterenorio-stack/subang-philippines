-- 0013_national_membership_enrollment.sql
-- Adds a President-authorized path for legacy and exceptional direct enrollment.
-- Normal application-based approvals remain unchanged.

BEGIN;

-- A direct enrollment is not a membership application. Keep the FK and unique
-- constraint, but allow NULL for memberships created through this separate path.
ALTER TABLE public.memberships
    ALTER COLUMN application_id DROP NOT NULL;

CREATE TABLE public.membership_enrollments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL UNIQUE
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    enrollment_type text NOT NULL
        CHECK (enrollment_type IN ('legacy', 'direct')),
    effective_membership_date date NOT NULL,
    membership_category text NOT NULL
        CHECK (btrim(membership_category) <> ''),
    reason text NOT NULL
        CHECK (btrim(reason) <> ''),
    historical_details jsonb NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(historical_details) = 'object'),
    enrolled_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.membership_enrollments IS
    'Immutable source and authorization record for National Executive President legacy or exceptional direct membership enrollments.';

CREATE OR REPLACE FUNCTION public.prevent_membership_enrollment_history_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
    RAISE EXCEPTION 'Membership enrollment history is immutable.';
END;
$function$;

CREATE TRIGGER membership_enrollments_immutable_update_delete
BEFORE UPDATE OR DELETE ON public.membership_enrollments
FOR EACH ROW
EXECUTE FUNCTION public.prevent_membership_enrollment_history_mutation();

CREATE TRIGGER membership_enrollments_immutable_truncate
BEFORE TRUNCATE ON public.membership_enrollments
FOR EACH STATEMENT
EXECUTE FUNCTION public.prevent_membership_enrollment_history_mutation();

REVOKE ALL ON TABLE public.membership_enrollments FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.membership_enrollments_id_seq FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.enroll_membership_direct(
    p_enrollment_type text,
    p_chapter_unit_id uuid,
    p_effective_membership_date date,
    p_membership_category text,
    p_reason text,
    p_person_id uuid DEFAULT NULL,
    p_full_name text DEFAULT NULL,
    p_preferred_name text DEFAULT NULL,
    p_historical_details jsonb DEFAULT '{}'::jsonb
)
RETURNS TABLE (
    membership_id uuid,
    membership_number text,
    person_id uuid,
    enrollment_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_person_id uuid;
    v_membership_id uuid;
    v_enrollment_id uuid;
    v_membership_number text;
    v_national_unit_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND pe.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    IF NOT public.is_subang_national_executive_president() THEN
        RAISE EXCEPTION 'Only the National Executive President may directly enroll members.';
    END IF;

    SELECT id
    INTO v_national_unit_id
    FROM public.organizational_units
    WHERE code = 'SUBANG-NATIONAL'
      AND unit_type = 'national'
      AND is_active = TRUE;

    IF v_national_unit_id IS NULL OR NOT public.has_permission('memberships.approve', v_national_unit_id) THEN
        RAISE EXCEPTION 'The required national membership approval permission is missing.';
    END IF;

    IF p_enrollment_type NOT IN ('legacy', 'direct') THEN
        RAISE EXCEPTION 'Enrollment type must be legacy or direct.';
    END IF;

    IF p_chapter_unit_id IS NULL
       OR p_effective_membership_date IS NULL
       OR p_membership_category IS NULL
       OR btrim(p_membership_category) = ''
       OR p_reason IS NULL
       OR btrim(p_reason) = '' THEN
        RAISE EXCEPTION 'Chapter, effective membership date, category, and reason are required.';
    END IF;

    IF p_effective_membership_date > (now() AT TIME ZONE 'Asia/Manila')::date THEN
        RAISE EXCEPTION 'The effective membership date cannot be in the future.';
    END IF;

    IF p_historical_details IS NULL
       OR jsonb_typeof(p_historical_details) <> 'object' THEN
        RAISE EXCEPTION 'Historical details must be a JSON object.';
    END IF;

    IF NOT EXISTS (
        WITH RECURSIVE ancestors AS (
            SELECT ou.id, ou.parent_id, ou.code, ou.unit_type, ou.is_active,
                   ARRAY[ou.id] AS visited, FALSE AS cycle_detected
            FROM public.organizational_units ou
            WHERE ou.id = p_chapter_unit_id
            UNION ALL
            SELECT parent.id, parent.parent_id, parent.code, parent.unit_type,
                   parent.is_active, child.visited || parent.id,
                   parent.id = ANY(child.visited)
            FROM public.organizational_units parent
            JOIN ancestors child ON parent.id = child.parent_id
            WHERE NOT child.cycle_detected
        )
        SELECT 1
        FROM ancestors
        HAVING bool_and(is_active)
           AND bool_or(unit_type = 'chapter')
           AND bool_or(code = 'SUBANG-NATIONAL' AND unit_type = 'national' AND parent_id IS NULL)
           AND NOT bool_or(cycle_detected)
    ) THEN
        RAISE EXCEPTION 'The selected chapter must be active and belong to the active national organizational hierarchy.';
    END IF;

    IF p_person_id IS NOT NULL THEN
        SELECT id INTO v_person_id
        FROM public.people
        WHERE id = p_person_id
          AND is_active = TRUE
        FOR UPDATE;

        IF v_person_id IS NULL THEN
            RAISE EXCEPTION 'The selected person does not exist or is inactive.';
        END IF;
    ELSE
        IF p_full_name IS NULL OR btrim(p_full_name) = '' THEN
            RAISE EXCEPTION 'A full name is required when creating a new person record.';
        END IF;

        INSERT INTO public.people (full_name, preferred_name, is_active)
        VALUES (btrim(p_full_name), NULLIF(btrim(p_preferred_name), ''), TRUE)
        RETURNING id INTO v_person_id;
    END IF;

    IF EXISTS (SELECT 1 FROM public.memberships WHERE person_id = v_person_id) THEN
        RAISE EXCEPTION 'This person already has an official membership.';
    END IF;

    v_membership_number := format(
        'SUB-%s-%s',
        to_char(now() AT TIME ZONE 'Asia/Manila', 'YYYY'),
        lpad(nextval('public.subang_membership_number_seq'::regclass)::text, 6, '0')
    );

    INSERT INTO public.memberships (
        membership_number,
        person_id,
        application_id,
        chapter_unit_id,
        approved_by_person_id,
        status
    )
    VALUES (
        v_membership_number,
        v_person_id,
        NULL,
        p_chapter_unit_id,
        v_actor_person_id,
        'active'
    )
    RETURNING id INTO v_membership_id;

    INSERT INTO public.membership_enrollments (
        membership_id,
        enrollment_type,
        effective_membership_date,
        membership_category,
        reason,
        historical_details,
        enrolled_by_person_id
    )
    VALUES (
        v_membership_id,
        p_enrollment_type,
        p_effective_membership_date,
        btrim(p_membership_category),
        btrim(p_reason),
        p_historical_details,
        v_actor_person_id
    )
    RETURNING id INTO v_enrollment_id;

    INSERT INTO public.membership_chapter_history (
        membership_id,
        event_type,
        previous_chapter_unit_id,
        new_chapter_unit_id,
        transfer_request_id,
        authorized_by_person_id,
        effective_on,
        reason
    )
    VALUES (
        v_membership_id,
        'initial_assignment',
        NULL,
        p_chapter_unit_id,
        NULL,
        v_actor_person_id,
        p_effective_membership_date,
        btrim(p_reason)
    );

    INSERT INTO public.membership_events (
        membership_id,
        actor_person_id,
        event_type,
        previous_status,
        new_status,
        description,
        details
    )
    VALUES (
        v_membership_id,
        v_actor_person_id,
        CASE WHEN p_enrollment_type = 'legacy'
             THEN 'legacy_membership_enrolled'
             ELSE 'direct_membership_enrolled'
        END,
        NULL,
        'active',
        CASE WHEN p_enrollment_type = 'legacy'
             THEN 'A pre-existing Subang member was entered into the digital membership register by the National Executive President.'
             ELSE 'A member was directly enrolled by the National Executive President under exceptional authority.'
        END,
        jsonb_build_object(
            'membership_number', v_membership_number,
            'enrollment_id', v_enrollment_id,
            'enrollment_type', p_enrollment_type,
            'effective_membership_date', p_effective_membership_date,
            'membership_category', btrim(p_membership_category),
            'chapter_unit_id', p_chapter_unit_id,
            'reason', btrim(p_reason)
        )
    );

    INSERT INTO public.audit_logs (
        actor_user_id,
        action,
        target_type,
        target_id,
        details
    )
    VALUES (
        auth.uid(),
        CASE WHEN p_enrollment_type = 'legacy'
             THEN 'membership.legacy_enrolled'
             ELSE 'membership.direct_enrolled'
        END,
        'membership',
        v_membership_id,
        jsonb_build_object(
            'person_id', v_person_id,
            'membership_number', v_membership_number,
            'enrollment_id', v_enrollment_id,
            'enrollment_type', p_enrollment_type,
            'effective_membership_date', p_effective_membership_date,
            'chapter_unit_id', p_chapter_unit_id,
            'membership_category', btrim(p_membership_category),
            'reason', btrim(p_reason)
        )
    );

    RETURN QUERY SELECT v_membership_id, v_membership_number, v_person_id, v_enrollment_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.enroll_membership_direct(
    text, uuid, date, text, text, uuid, text, text, jsonb
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.enroll_membership_direct(
    text, uuid, date, text, text, uuid, text, text, jsonb
) TO authenticated;

COMMIT;
