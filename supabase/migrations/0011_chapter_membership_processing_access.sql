-- 0011_chapter_membership_processing_access.sql
-- Chapter-scoped membership processing retrieval.
-- These functions expose only the minimum register fields needed by chapter officers.
-- Private applicant details remain available only through the national HR dossier functions.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_chapter_membership_processing_options()
RETURNS TABLE (
    chapter_id uuid,
    chapter_code text,
    chapter_name text,
    chapter_level text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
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
        RAISE EXCEPTION 'No active person profile was found.';
    END IF;

    RETURN QUERY
    SELECT ou.id, ou.code, ou.name, ou.chapter_level
    FROM public.organizational_units ou
    WHERE ou.unit_type = 'chapter'
      AND ou.is_active = TRUE
      AND (
          public.has_permission('membership_applications.process', ou.id)
          OR public.has_permission('internships.manage', ou.id)
          OR public.has_permission('service_hours.record', ou.id)
          OR public.has_permission('service_hours.verify', ou.id)
      )
    ORDER BY ou.name;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_chapter_membership_application_register(
    p_chapter_id uuid,
    p_status text DEFAULT NULL,
    p_limit integer DEFAULT 100,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    application_id uuid,
    application_number text,
    applicant_name text,
    chapter_name text,
    chapter_type text,
    application_status text,
    submitted_at timestamptz,
    last_updated_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_person_id uuid;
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
        RAISE EXCEPTION 'No active person profile was found.';
    END IF;

    IF p_chapter_id IS NULL THEN
        RAISE EXCEPTION 'A chapter is required.';
    END IF;

    IF NOT (
        public.has_permission('membership_applications.process', p_chapter_id)
        OR public.has_permission('internships.manage', p_chapter_id)
        OR public.has_permission('service_hours.record', p_chapter_id)
        OR public.has_permission('service_hours.verify', p_chapter_id)
    ) THEN
        RAISE EXCEPTION 'You are not authorized to view membership processing records for this chapter.';
    END IF;

    IF p_status IS NOT NULL AND p_status NOT IN (
        'submitted',
        'under_review',
        'internship',
        'membership_interview',
        'examination',
        'chapter_endorsement',
        'hr_validation',
        'for_final_approval',
        'approved',
        'rejected',
        'withdrawn',
        'deferred'
    ) THEN
        RAISE EXCEPTION 'The requested application status is invalid.';
    END IF;

    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100
       OR p_offset IS NULL OR p_offset < 0 THEN
        RAISE EXCEPTION 'Invalid pagination parameters.';
    END IF;

    RETURN QUERY
    SELECT
        ma.id,
        ma.application_number,
        applicant.full_name,
        chapter.name,
        chapter.chapter_type,
        ma.status,
        ma.submitted_at,
        ma.updated_at
    FROM public.membership_applications ma
    JOIN public.people applicant ON applicant.id = ma.person_id
    JOIN public.organizational_units chapter ON chapter.id = ma.chapter_unit_id
    WHERE ma.chapter_unit_id = p_chapter_id
      AND (p_status IS NULL OR ma.status = p_status)
    ORDER BY ma.submitted_at DESC, ma.id DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_chapter_membership_supervisor_options(
    p_chapter_id uuid
)
RETURNS TABLE (
    person_id uuid,
    full_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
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
        RAISE EXCEPTION 'No active person profile was found.';
    END IF;

    IF p_chapter_id IS NULL
       OR NOT public.has_permission('membership_applications.process', p_chapter_id) THEN
        RAISE EXCEPTION 'You are not authorized to assign internship supervisors for this chapter.';
    END IF;

    RETURN QUERY
    SELECT pe.id, pe.full_name
    FROM public.people pe
    WHERE pe.is_active = TRUE
    ORDER BY pe.full_name;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_chapter_membership_processing_options()
    FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_chapter_membership_application_register(uuid, text, integer, integer)
    FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_chapter_membership_supervisor_options(uuid)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_chapter_membership_processing_options()
    TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_chapter_membership_application_register(uuid, text, integer, integer)
    TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_chapter_membership_supervisor_options(uuid)
    TO authenticated;

COMMIT;
