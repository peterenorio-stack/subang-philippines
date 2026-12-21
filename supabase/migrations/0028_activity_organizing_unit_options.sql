-- 0028_activity_organizing_unit_options.sql
-- Expose only active organizational units the current officer may manage
-- activities for. The National Executive President retains organization-wide
-- access through the existing authorization rule.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_activity_organizing_units()
RETURNS TABLE (
    id uuid,
    code text,
    name text,
    unit_type text,
    chapter_level text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor uuid;
    v_is_national_executive_president boolean;
BEGIN
    v_actor := public.activity_current_actor_person_id();
    v_is_national_executive_president :=
        public.is_subang_national_executive_president();

    RETURN QUERY
    SELECT
        ou.id,
        ou.code,
        ou.name,
        ou.unit_type,
        ou.chapter_level
    FROM public.organizational_units ou
    WHERE ou.is_active = TRUE
      AND (
          v_is_national_executive_president
          OR public.has_permission('events.manage', ou.id)
      )
    ORDER BY
        CASE WHEN ou.chapter_level IS NULL THEN 1 ELSE 0 END,
        ou.name;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_activity_organizing_units()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_organizing_units()
    TO authenticated;

COMMENT ON FUNCTION public.get_activity_organizing_units() IS
    'Returns only active organizational units where the authenticated person may manage activities. National Executive President access is organization-wide.';

COMMIT;
