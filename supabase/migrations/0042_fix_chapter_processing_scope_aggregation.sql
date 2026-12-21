-- 0042_fix_chapter_processing_scope_aggregation.sql
-- Replaces the officer dashboard context function with corrected chapter-only aggregation.
-- Read-only dashboard context for active non-NEP assignments.
-- Does not grant permissions or change existing role/permission mappings.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_my_officer_dashboard_context()
RETURNS TABLE (
    is_national_executive_president boolean,
    person_name text,
    assignments jsonb,
    can_manage_hr boolean,
    can_view_member_directory boolean,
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
    v_hr_unit_id uuid;
    v_assignments jsonb;
    v_can_manage_hr boolean := FALSE;
    v_can_view_member_directory boolean := FALSE;
    v_can_view_member_directory_scoped boolean := FALSE;
    v_can_view_activities boolean := FALSE;
    v_can_manage_organization boolean := FALSE;
    v_can_process_membership boolean := FALSE;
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

    SELECT unit.id
    INTO v_hr_unit_id
    FROM public.organizational_units unit
    WHERE unit.code = 'DEPT-HR-MEMBERSHIP'
      AND unit.unit_type = 'department'
      AND unit.is_active = TRUE
    LIMIT 1;

    IF v_hr_unit_id IS NOT NULL THEN
        v_can_manage_hr := COALESCE(
            public.has_permission('membership_applications.view', v_hr_unit_id),
            FALSE
        );
        v_can_view_member_directory := COALESCE(
            public.has_permission('memberships.directory.view', v_hr_unit_id),
            FALSE
        );
    END IF;

    SELECT
        COALESCE(
            jsonb_agg(
                jsonb_build_object(
                    'assignment_id', assignment.id,
                    'position_title', position.title,
                    'scope_type', position.scope_type,
                    'scope_unit_id', unit.id,
                    'scope_code', unit.code,
                    'scope_name', unit.name,
                    'unit_type', unit.unit_type,
                    'chapter_level', unit.chapter_level,
                    'can_view_activities',
                        COALESCE(public.has_permission('events.view', unit.id), FALSE)
                        OR COALESCE(public.has_permission('events.manage', unit.id), FALSE),
                    'can_manage_organization',
                        COALESCE(public.has_permission('organization.manage', unit.id), FALSE),
                    'can_process_membership',
                        COALESCE(public.has_permission('membership_applications.process', unit.id), FALSE)
                        OR COALESCE(public.has_permission('internships.manage', unit.id), FALSE)
                        OR COALESCE(public.has_permission('service_hours.record', unit.id), FALSE)
                        OR COALESCE(public.has_permission('service_hours.verify', unit.id), FALSE)
                        OR COALESCE(public.has_permission('membership_applications.endorse', unit.id), FALSE),
                    'can_view_member_directory',
                        COALESCE(public.has_permission('memberships.directory.view', unit.id), FALSE)
                )
                ORDER BY
                    CASE position.scope_type
                        WHEN 'national' THEN 1
                        WHEN 'unit' THEN 2
                        WHEN 'program' THEN 3
                        WHEN 'chapter' THEN 4
                        ELSE 10
                    END,
                    assignment.starts_on DESC,
                    assignment.id
            ),
            '[]'::jsonb
        ),
        COALESCE(bool_or(
            COALESCE(public.has_permission('events.view', unit.id), FALSE)
            OR COALESCE(public.has_permission('events.manage', unit.id), FALSE)
        ), FALSE),
        COALESCE(bool_or(
            COALESCE(public.has_permission('organization.manage', unit.id), FALSE)
            AND unit.unit_type = 'chapter'
        ), FALSE),
        COALESCE(bool_or(
            (
                COALESCE(public.has_permission('membership_applications.process', unit.id), FALSE)
                OR COALESCE(public.has_permission('internships.manage', unit.id), FALSE)
                OR COALESCE(public.has_permission('service_hours.record', unit.id), FALSE)
                OR COALESCE(public.has_permission('service_hours.verify', unit.id), FALSE)
                OR COALESCE(public.has_permission('membership_applications.endorse', unit.id), FALSE)
            )
            AND unit.unit_type = 'chapter'
        ), FALSE),
        COALESCE(bool_or(
            COALESCE(public.has_permission('memberships.directory.view', unit.id), FALSE)
            AND unit.unit_type = 'chapter'
        ), FALSE)
    INTO
        v_assignments,
        v_can_view_activities,
        v_can_manage_organization,
        v_can_process_membership,
        v_can_view_member_directory_scoped
    FROM public.role_assignments assignment
    JOIN public.positions position ON position.id = assignment.position_id
    JOIN public.organizational_units unit ON unit.id = assignment.scope_unit_id
    WHERE assignment.person_id = v_person_id
      AND assignment.status = 'active'
      AND assignment.starts_on <= CURRENT_DATE
      AND (assignment.ends_on IS NULL OR assignment.ends_on >= CURRENT_DATE)
      AND position.is_active = TRUE
      AND unit.is_active = TRUE;

    v_can_view_member_directory := v_can_view_member_directory OR v_can_view_member_directory_scoped;

    RETURN QUERY
    SELECT
        v_is_nep,
        v_person_name,
        COALESCE(v_assignments, '[]'::jsonb),
        v_can_manage_hr,
        v_can_view_member_directory,
        v_can_view_activities,
        v_can_manage_organization,
        v_can_process_membership;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_officer_dashboard_context()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_officer_dashboard_context()
TO authenticated;

COMMENT ON FUNCTION public.get_my_officer_dashboard_context()
IS 'Returns only the signed-in active member current role assignments and permission-derived workspace flags. It grants no permissions and exposes no organization-wide records.';

COMMIT;
