-- 0034_member_activity_history.sql
-- Read-only, authenticated member access to the member's own verified
-- activity participation and session attendance history.
-- Direct table access remains revoked; identity is derived from auth.uid().

BEGIN;

CREATE OR REPLACE FUNCTION public.get_my_activity_history()
RETURNS TABLE (
    activity_id uuid,
    activity_title text,
    activity_type text,
    starts_on date,
    ends_on date,
    venue text,
    organizing_unit_name text,
    activity_status text,
    participation_role text,
    participation_verified_at timestamptz,
    attendance_sessions jsonb
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_person_id uuid;
    v_membership_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
      INTO v_person_id
      FROM public.user_profiles up
      JOIN public.people pe
        ON pe.id = up.person_id
     WHERE up.auth_user_id = v_user_id
       AND pe.is_active = TRUE;

    IF v_person_id IS NULL THEN
        RAISE EXCEPTION 'An active member account is required.';
    END IF;

    SELECT m.id
      INTO v_membership_id
      FROM public.memberships m
      JOIN public.people pe
        ON pe.id = m.person_id
     WHERE m.person_id = v_person_id
       AND m.status = 'active'
       AND pe.is_active = TRUE;

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'An active membership linked to this account is required.';
    END IF;

    RETURN QUERY
    SELECT
        a.id,
        a.title,
        a.activity_type,
        a.starts_on,
        a.ends_on,
        a.venue,
        ou.name,
        a.status,
        ap.participation_role,
        ap.verified_at,
        COALESCE(session_history.sessions, '[]'::jsonb)
    FROM public.activity_participants ap
    JOIN public.activities a
      ON a.id = ap.activity_id
    JOIN public.organizational_units ou
      ON ou.id = a.organizing_unit_id
    LEFT JOIN LATERAL (
        SELECT jsonb_agg(
            jsonb_build_object(
                'session_id', s.id,
                'session_name', s.session_name,
                'starts_at', s.starts_at,
                'ends_at', s.ends_at,
                'attendance_status', COALESCE(ar.attendance_status, 'not_recorded'),
                'attendance_source', ar.attendance_source,
                'checked_in_at', ar.checked_in_at
            )
            ORDER BY s.starts_at ASC, s.session_name ASC
        ) AS sessions
        FROM public.activity_attendance_sessions s
        LEFT JOIN public.activity_attendance_records ar
          ON ar.session_id = s.id
         AND ar.participant_id = ap.id
         AND ar.activity_id = a.id
        WHERE s.activity_id = a.id
    ) AS session_history ON TRUE
    WHERE ap.participant_type = 'member'
      AND ap.membership_id = v_membership_id
      AND ap.person_id = v_person_id
      AND ap.participation_status = 'verified'
    ORDER BY a.starts_on DESC, a.created_at DESC;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_activity_history()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_activity_history()
    TO authenticated;

COMMENT ON FUNCTION public.get_my_activity_history() IS
    'Returns only the authenticated active member’s own verified activity participation and session attendance. Read-only; no caller-supplied member or person identifier.';

COMMIT;
