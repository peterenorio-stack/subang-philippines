-- 0038_role_aware_admin_dashboard.sql
-- Returns only the signed-in person's own current leadership context.
-- National dashboard data remains behind its existing NEP-only RPCs.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_my_admin_dashboard_context()
RETURNS TABLE (
    is_national_executive_president boolean,
    person_name text,
    position_title text,
    chapter_name text,
    chapter_level text,
    scope_unit_id uuid,
    can_view_activities boolean,
    can_manage_organization boolean,
    can_process_membership boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_user_id uuid;
    v_person_id uuid;
    v_person_name text;
    v_is_nep boolean;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT profile.person_id, person.full_name
    INTO v_person_id, v_person_name
    FROM public.user_profiles profile
    JOIN public.people person ON person.id = profile.person_id
    WHERE profile.auth_user_id = v_user_id
      AND person.is_active = TRUE;

    IF v_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang member profile is required.';
    END IF;

    v_is_nep := public.is_subang_national_executive_president();

    IF v_is_nep THEN
        RETURN QUERY
        SELECT TRUE, v_person_name, 'Executive President'::text,
               'Subang Philippines'::text, NULL::text, NULL::uuid,
               TRUE, TRUE, TRUE;
        RETURN;
    END IF;

    RETURN QUERY
    SELECT
        FALSE,
        v_person_name,
        current_role.position_title,
        current_role.chapter_name,
        current_role.chapter_level,
        current_role.scope_unit_id,
        COALESCE(public.has_permission('events.view', current_role.scope_unit_id), FALSE),
        COALESCE(public.has_permission('organization.manage', current_role.scope_unit_id), FALSE),
        COALESCE(public.has_permission('membership_applications.process', current_role.scope_unit_id), FALSE)
    FROM (
        SELECT
            position.title AS position_title,
            unit.name AS chapter_name,
            unit.chapter_level,
            assignment.scope_unit_id
        FROM public.role_assignments assignment
        JOIN public.positions position ON position.id = assignment.position_id
        JOIN public.organizational_units unit ON unit.id = assignment.scope_unit_id
        WHERE assignment.person_id = v_person_id
          AND assignment.status = 'active'
          AND assignment.starts_on <= CURRENT_DATE
          AND (assignment.ends_on IS NULL OR assignment.ends_on >= CURRENT_DATE)
          AND position.is_active = TRUE
          AND unit.is_active = TRUE
          AND unit.unit_type = 'chapter'
        ORDER BY
            CASE position.title
                WHEN 'Provincial Director' THEN 1
                WHEN 'City Director' THEN 2
                WHEN 'Municipal Director' THEN 3
                WHEN 'Executive President' THEN 4
                WHEN 'Executive Vice President' THEN 5
                WHEN 'Deputy Director' THEN 6
                ELSE 10
            END,
            assignment.starts_on DESC,
            assignment.id
        LIMIT 1
    ) AS current_role;

    IF NOT FOUND THEN
        RETURN QUERY
        SELECT FALSE, v_person_name, NULL::text, NULL::text, NULL::text,
               NULL::uuid, FALSE, FALSE, FALSE;
    END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_admin_dashboard_context()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_admin_dashboard_context()
TO authenticated;

COMMENT ON FUNCTION public.get_my_admin_dashboard_context()
IS 'Returns the signed-in active member own current leadership designation and chapter scope, plus scoped navigation capabilities. National figures remain protected by separate NEP-only RPCs.';

COMMIT;
