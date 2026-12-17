-- 0025_national_executive_dashboard_operations.sql
-- Additional read-only operational indicators for the National Executive President.
-- Counts only; no member or chapter records are changed.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_national_executive_dashboard_operations()
RETURNS TABLE (
    pending_account_activations bigint,
    pending_chapter_transfers bigint,
    non_active_memberships bigint,
    inactive_chapters bigint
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
        RAISE EXCEPTION 'Only the National Executive President may access national dashboard operations.';
    END IF;

    RETURN QUERY
    SELECT
        (SELECT count(*)
         FROM public.member_account_activation_requests request
         WHERE request.status = 'pending'),
        (SELECT count(*)
         FROM public.membership_chapter_transfer_requests request
         WHERE request.status = 'pending'),
        (SELECT count(*)
         FROM public.memberships membership
         WHERE membership.status <> 'active'),
        (SELECT count(*)
         FROM public.organizational_units unit
         WHERE unit.unit_type = 'chapter'
           AND unit.is_active = FALSE);
END;
$function$;

REVOKE ALL ON FUNCTION public.get_national_executive_dashboard_operations()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_executive_dashboard_operations()
    TO authenticated;

COMMENT ON FUNCTION public.get_national_executive_dashboard_operations()
IS 'Read-only national dashboard counts for pending account activations, pending chapter transfers, non-active memberships, and inactive chapters. Restricted to the National Executive President.';

COMMIT;
