-- 0029_activity_participant_search_options.sql
-- Secure, activity-scoped search options for linking existing members and
-- membership applicants to an activity. No person or membership records are
-- created by these lookup functions.

BEGIN;

CREATE OR REPLACE FUNCTION public.search_activity_member_options(
    p_activity_id uuid,
    p_search text
)
RETURNS TABLE (
    membership_id uuid,
    membership_number text,
    display_name text,
    chapter_name text,
    membership_status text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor uuid;
    v_unit uuid;
    v_historical boolean;
    v_activity_status text;
    v_search text;
BEGIN
    v_actor := public.activity_current_actor_person_id();
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    v_search := NULLIF(btrim(p_search), '');
    IF v_search IS NULL OR char_length(v_search) < 2 OR char_length(v_search) > 100 THEN
        RAISE EXCEPTION 'Enter a search term between 2 and 100 characters.';
    END IF;

    SELECT a.organizing_unit_id, a.is_historical, a.status
    INTO v_unit, v_historical, v_activity_status
    FROM public.activities a
    WHERE a.id = p_activity_id;

    IF v_unit IS NULL THEN
        RAISE EXCEPTION 'Activity not found.';
    END IF;
    IF v_activity_status = 'cancelled'
       OR (v_activity_status = 'completed' AND NOT v_historical) THEN
        RAISE EXCEPTION 'Participants cannot be added to this activity.';
    END IF;
    IF NOT public.is_subang_national_executive_president()
       AND NOT public.has_permission('events.manage', v_unit) THEN
        RAISE EXCEPTION 'You do not have permission to manage this activity.';
    END IF;

    RETURN QUERY
    SELECT
        m.id,
        m.membership_number,
        COALESCE(NULLIF(pe.preferred_name, ''), pe.full_name),
        ou.name,
        m.status
    FROM public.memberships m
    JOIN public.people pe ON pe.id = m.person_id
    JOIN public.organizational_units ou ON ou.id = m.chapter_unit_id
    WHERE (v_historical OR (m.status = 'active' AND pe.is_active = TRUE))
      AND (
          m.membership_number ILIKE '%' || v_search || '%'
          OR pe.full_name ILIKE '%' || v_search || '%'
          OR COALESCE(pe.preferred_name, '') ILIKE '%' || v_search || '%'
      )
      AND NOT EXISTS (
          SELECT 1
          FROM public.activity_participants ap
          WHERE ap.activity_id = p_activity_id
            AND ap.membership_id = m.id
      )
    ORDER BY pe.full_name, m.membership_number
    LIMIT 30;
END;
$function$;

CREATE OR REPLACE FUNCTION public.search_activity_applicant_options(
    p_activity_id uuid,
    p_search text
)
RETURNS TABLE (
    application_id uuid,
    display_name text,
    application_status text,
    chapter_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor uuid;
    v_unit uuid;
    v_historical boolean;
    v_activity_status text;
    v_search text;
BEGIN
    v_actor := public.activity_current_actor_person_id();
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    v_search := NULLIF(btrim(p_search), '');
    IF v_search IS NULL OR char_length(v_search) < 2 OR char_length(v_search) > 100 THEN
        RAISE EXCEPTION 'Enter a search term between 2 and 100 characters.';
    END IF;

    SELECT a.organizing_unit_id, a.is_historical, a.status
    INTO v_unit, v_historical, v_activity_status
    FROM public.activities a
    WHERE a.id = p_activity_id;

    IF v_unit IS NULL THEN
        RAISE EXCEPTION 'Activity not found.';
    END IF;
    IF v_activity_status = 'cancelled'
       OR (v_activity_status = 'completed' AND NOT v_historical) THEN
        RAISE EXCEPTION 'Participants cannot be added to this activity.';
    END IF;
    IF NOT public.is_subang_national_executive_president()
       AND NOT public.has_permission('events.manage', v_unit) THEN
        RAISE EXCEPTION 'You do not have permission to manage this activity.';
    END IF;

    RETURN QUERY
    SELECT
        ma.id,
        COALESCE(NULLIF(pe.preferred_name, ''), pe.full_name),
        ma.status,
        ou.name
    FROM public.membership_applications ma
    JOIN public.people pe ON pe.id = ma.person_id
    JOIN public.organizational_units ou ON ou.id = ma.chapter_unit_id
    WHERE ma.chapter_unit_id = v_unit
      AND (v_historical OR ma.status IN (
          'submitted', 'under_review', 'internship', 'membership_interview',
          'examination', 'chapter_endorsement', 'hr_validation', 'for_final_approval'
      ))
      AND (
          pe.full_name ILIKE '%' || v_search || '%'
          OR COALESCE(pe.preferred_name, '') ILIKE '%' || v_search || '%'
      )
      AND NOT EXISTS (
          SELECT 1
          FROM public.activity_participants ap
          WHERE ap.activity_id = p_activity_id
            AND ap.application_id = ma.id
      )
    ORDER BY pe.full_name, ma.created_at DESC
    LIMIT 30;
END;
$function$;

REVOKE ALL ON FUNCTION public.search_activity_member_options(uuid, text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_activity_member_options(uuid, text)
    TO authenticated;

REVOKE ALL ON FUNCTION public.search_activity_applicant_options(uuid, text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_activity_applicant_options(uuid, text)
    TO authenticated;

COMMENT ON FUNCTION public.search_activity_member_options(uuid, text) IS
    'Searches eligible existing membership records for an activity manager. Returns limited identity fields and excludes memberships already linked to the activity.';
COMMENT ON FUNCTION public.search_activity_applicant_options(uuid, text) IS
    'Searches eligible applications from the activity organizing chapter for an activity manager. Returns limited identity fields and excludes applications already linked to the activity.';

COMMIT;
