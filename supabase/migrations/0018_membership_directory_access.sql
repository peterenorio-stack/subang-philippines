-- 0018_membership_directory_access.sql
-- Adds a separately permissioned, read-only directory of enrolled members.
-- National Executive President has national access. Other users require an
-- explicit memberships.directory.view grant scoped to HR or a chapter.
-- No position permissions or individual grants are assigned automatically.

BEGIN;

INSERT INTO public.permissions (code, name, description)
SELECT
    'memberships.directory.view',
    'View Member Directory',
    'View enrolled member directory records within the explicitly authorized organizational scope.'
WHERE NOT EXISTS (
    SELECT 1
    FROM public.permissions
    WHERE code = 'memberships.directory.view'
);

CREATE OR REPLACE FUNCTION public.get_membership_directory(
    p_search text DEFAULT NULL,
    p_chapter_id uuid DEFAULT NULL,
    p_limit integer DEFAULT 50,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    membership_id uuid,
    membership_number text,
    full_name text,
    preferred_name text,
    chapter_id uuid,
    chapter_name text,
    chapter_type text,
    membership_status text,
    effective_membership_date date,
    membership_category text,
    approved_at timestamptz,
    total_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_hr_unit_id uuid;
    v_is_national boolean;
    v_has_hr_access boolean := FALSE;
    v_search text;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people actor
      ON actor.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND actor.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100
       OR p_offset IS NULL OR p_offset < 0 THEN
        RAISE EXCEPTION 'Invalid pagination parameters.';
    END IF;

    v_search := NULLIF(btrim(p_search), '');

    v_is_national := public.is_subang_national_executive_president();

    SELECT ou.id
    INTO v_hr_unit_id
    FROM public.organizational_units ou
    WHERE ou.code = 'DEPT-HR-MEMBERSHIP'
      AND ou.unit_type = 'department'
      AND ou.is_active = TRUE;

    IF v_hr_unit_id IS NOT NULL THEN
        v_has_hr_access := public.has_permission(
            'memberships.directory.view',
            v_hr_unit_id
        );
    END IF;

    IF p_chapter_id IS NOT NULL
       AND NOT EXISTS (
           SELECT 1
           FROM public.organizational_units chapter
           WHERE chapter.id = p_chapter_id
             AND chapter.unit_type = 'chapter'
             AND chapter.is_active = TRUE
       ) THEN
        RAISE EXCEPTION 'The selected chapter is invalid or inactive.';
    END IF;

    IF p_chapter_id IS NOT NULL
       AND NOT v_is_national
       AND NOT v_has_hr_access
       AND NOT public.has_permission(
           'memberships.directory.view',
           p_chapter_id
       ) THEN
        RAISE EXCEPTION 'You are not authorized to view the Member Directory for this chapter.';
    END IF;

    IF p_chapter_id IS NULL
       AND NOT v_is_national
       AND NOT v_has_hr_access
       AND NOT EXISTS (
           SELECT 1
           FROM public.organizational_units chapter
           WHERE chapter.unit_type = 'chapter'
             AND chapter.is_active = TRUE
             AND public.has_permission(
                 'memberships.directory.view',
                 chapter.id
             )
       ) THEN
        RAISE EXCEPTION 'You do not have permission to view the Member Directory.';
    END IF;

    RETURN QUERY
    WITH directory_rows AS (
        SELECT
            m.id AS membership_id,
            m.membership_number,
            person.full_name,
            person.preferred_name,
            chapter.id AS chapter_id,
            chapter.name AS chapter_name,
            chapter.chapter_type,
            m.status AS membership_status,
            COALESCE(
                correction.corrected_effective_date,
                enrollment.effective_membership_date,
                m.approved_at::date
            ) AS effective_membership_date,
            enrollment.membership_category,
            m.approved_at
        FROM public.memberships m
        JOIN public.people person
          ON person.id = m.person_id
        JOIN public.organizational_units chapter
          ON chapter.id = m.chapter_unit_id
        LEFT JOIN public.membership_enrollments enrollment
          ON enrollment.membership_id = m.id
        LEFT JOIN LATERAL (
            SELECT
                (membership_event.details->>'corrected_effective_membership_date')::date
                    AS corrected_effective_date
            FROM public.membership_events membership_event
            WHERE membership_event.membership_id = m.id
              AND membership_event.event_type = 'membership_effective_date_corrected'
              AND membership_event.details->>'enrollment_id' = enrollment.id::text
            ORDER BY membership_event.created_at DESC, membership_event.id DESC
            LIMIT 1
        ) correction ON TRUE
        WHERE chapter.unit_type = 'chapter'
          AND (p_chapter_id IS NULL OR chapter.id = p_chapter_id)
          AND (
              v_is_national
              OR v_has_hr_access
              OR public.has_permission(
                  'memberships.directory.view',
                  chapter.id
              )
          )
          AND (
              v_search IS NULL
              OR m.membership_number ILIKE '%' || v_search || '%'
              OR person.full_name ILIKE '%' || v_search || '%'
              OR COALESCE(person.preferred_name, '') ILIKE '%' || v_search || '%'
          )
    )
    SELECT
        directory_row.membership_id,
        directory_row.membership_number,
        directory_row.full_name,
        directory_row.preferred_name,
        directory_row.chapter_id,
        directory_row.chapter_name,
        directory_row.chapter_type,
        directory_row.membership_status,
        directory_row.effective_membership_date,
        directory_row.membership_category,
        directory_row.approved_at,
        count(*) OVER () AS total_count
    FROM directory_rows directory_row
    ORDER BY directory_row.full_name, directory_row.membership_number
    LIMIT p_limit
    OFFSET p_offset;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_membership_directory(text, uuid, integer, integer)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_membership_directory(text, uuid, integer, integer)
    TO authenticated;

COMMENT ON FUNCTION public.get_membership_directory(text, uuid, integer, integer)
IS 'Returns a paginated, read-only directory of enrolled members. National Executive President access is national-wide; other access requires an explicit memberships.directory.view permission at the HR department or the member chapter. Corrected commencement dates are resolved from the latest append-only correction event.';

COMMIT;
