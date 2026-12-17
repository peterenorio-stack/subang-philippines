-- 0024_national_executive_dashboard_summary.sql
-- Read-only national dashboard metrics, restricted to the National Executive President.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_national_executive_dashboard_summary()
RETURNS TABLE (
    active_members bigint,
    total_members bigint,
    active_chapters bigint,
    total_chapters bigint,
    current_appointments bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.user_profiles profile
        JOIN public.people person ON person.id = profile.person_id
        WHERE profile.auth_user_id = auth.uid()
          AND person.is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    IF NOT public.is_subang_national_executive_president() THEN
        RAISE EXCEPTION 'Only the National Executive President may access the national dashboard.';
    END IF;

    RETURN QUERY
    SELECT
        (SELECT count(*) FROM public.memberships membership WHERE membership.status = 'active'),
        (SELECT count(*) FROM public.memberships membership),
        (SELECT count(*) FROM public.organizational_units unit
         WHERE unit.unit_type = 'chapter' AND unit.is_active = TRUE),
        (SELECT count(*) FROM public.organizational_units unit
         WHERE unit.unit_type = 'chapter'),
        (SELECT count(*) FROM public.role_assignments assignment
         WHERE assignment.status = 'active'
           AND assignment.starts_on <= CURRENT_DATE
           AND (assignment.ends_on IS NULL OR assignment.ends_on >= CURRENT_DATE));
END;
$function$;

REVOKE ALL ON FUNCTION public.get_national_executive_dashboard_summary()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_executive_dashboard_summary()
    TO authenticated;

COMMENT ON FUNCTION public.get_national_executive_dashboard_summary()
IS 'Read-only organization-wide summary for the National Executive President. Authorization is checked inside the function; no general staff or chapter-level access is granted.';

COMMIT;
