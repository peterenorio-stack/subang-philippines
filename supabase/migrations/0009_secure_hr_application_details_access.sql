-- 0009_secure_hr_application_details_access.sql
-- HR-only retrieval of private application details.
-- No direct table access is granted to authenticated clients.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_hr_membership_application_details(
    p_application_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_details jsonb;
    v_hr_unit_id uuid := '800399ee-7e5a-45bb-97c1-911c5d460a56'::uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.user_profiles up
        JOIN public.people p ON p.id = up.person_id
        WHERE up.auth_user_id = auth.uid()
          AND p.is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    IF NOT (
        public.is_subang_national_executive_president()
        OR public.has_permission('membership_applications.view', v_hr_unit_id)
    ) THEN
        RAISE EXCEPTION 'You are not authorized to view private membership application details.';
    END IF;

    SELECT mad.submitted_details
    INTO v_details
    FROM public.membership_application_details mad
    WHERE mad.application_id = p_application_id;

    IF v_details IS NULL THEN
        RAISE EXCEPTION 'Private application details were not found.';
    END IF;

    RETURN v_details;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_hr_membership_application_details(uuid)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_hr_membership_application_details(uuid)
    TO authenticated;

COMMIT;
