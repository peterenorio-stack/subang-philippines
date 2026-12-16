-- 0017_append_membership_effective_date_corrections.sql
-- Records authorized commencement-date corrections as new immutable membership events.
-- The original enrollment and chapter-assignment history remain unchanged.

BEGIN;

CREATE OR REPLACE FUNCTION public.correct_membership_effective_date(
    p_membership_number text,
    p_enrollment_id uuid,
    p_expected_current_date date,
    p_corrected_effective_date date,
    p_reason text
)
RETURNS date
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_national_unit_id uuid;
    v_membership_id uuid;
    v_original_effective_date date;
    v_current_effective_date date;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people actor ON actor.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND actor.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    IF NOT public.is_subang_national_executive_president() THEN
        RAISE EXCEPTION 'Only the National Executive President may correct an official membership effective date.';
    END IF;

    SELECT ou.id
    INTO v_national_unit_id
    FROM public.organizational_units ou
    WHERE ou.code = 'SUBANG-NATIONAL'
      AND ou.unit_type = 'national'
      AND ou.is_active = TRUE;

    IF v_national_unit_id IS NULL
       OR NOT public.has_permission('memberships.approve', v_national_unit_id) THEN
        RAISE EXCEPTION 'The required national membership approval permission is missing.';
    END IF;

    IF p_membership_number IS NULL OR btrim(p_membership_number) = ''
       OR p_enrollment_id IS NULL
       OR p_expected_current_date IS NULL
       OR p_corrected_effective_date IS NULL
       OR p_reason IS NULL OR length(btrim(p_reason)) < 10 THEN
        RAISE EXCEPTION 'Membership number, enrollment, expected date, corrected date, and a reason of at least 10 characters are required.';
    END IF;

    IF p_corrected_effective_date > (now() AT TIME ZONE 'Asia/Manila')::date THEN
        RAISE EXCEPTION 'The corrected effective membership date cannot be in the future.';
    END IF;

    SELECT m.id, e.effective_membership_date
    INTO v_membership_id, v_original_effective_date
    FROM public.memberships m
    JOIN public.membership_enrollments e
      ON e.membership_id = m.id
    WHERE m.membership_number = btrim(p_membership_number)
      AND e.id = p_enrollment_id
    FOR UPDATE OF m;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'The specified membership and enrollment record were not found.';
    END IF;

    SELECT COALESCE(
        (
            SELECT (ev.details->>'corrected_effective_membership_date')::date
            FROM public.membership_events ev
            WHERE ev.membership_id = v_membership_id
              AND ev.event_type = 'membership_effective_date_corrected'
              AND ev.details->>'enrollment_id' = p_enrollment_id::text
            ORDER BY ev.created_at DESC, ev.id DESC
            LIMIT 1
        ),
        v_original_effective_date
    )
    INTO v_current_effective_date;

    IF v_current_effective_date <> p_expected_current_date THEN
        RAISE EXCEPTION
            'The expected current effective date (%) does not match the recorded current date (%). No correction was recorded.',
            p_expected_current_date, v_current_effective_date;
    END IF;

    IF p_corrected_effective_date = v_current_effective_date THEN
        RAISE EXCEPTION 'The corrected date is already the current effective date.';
    END IF;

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
        'membership_effective_date_corrected',
        NULL,
        NULL,
        'The official membership commencement date was corrected by the National Executive President. The original enrollment record remains unchanged.',
        jsonb_build_object(
            'membership_number', btrim(p_membership_number),
            'enrollment_id', p_enrollment_id,
            'original_enrollment_effective_date', v_original_effective_date,
            'previous_effective_membership_date', v_current_effective_date,
            'corrected_effective_membership_date', p_corrected_effective_date,
            'correction_scope', 'membership_commencement_only',
            'reason', btrim(p_reason)
        )
    );

    RETURN p_corrected_effective_date;
END;
$function$;

REVOKE ALL ON FUNCTION public.correct_membership_effective_date(text, uuid, date, date, text)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.correct_membership_effective_date(text, uuid, date, date, text)
    TO authenticated;

COMMENT ON FUNCTION public.correct_membership_effective_date(text, uuid, date, date, text)
IS 'Appends an authorized correction to a membership commencement date without mutating immutable enrollment or chapter-assignment history. The latest correction event is the authoritative effective date.';

COMMIT;
