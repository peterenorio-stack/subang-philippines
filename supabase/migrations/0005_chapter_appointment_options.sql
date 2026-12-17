-- Read-only options for the chapter officer appointment form.
-- Appointment creation remains exclusively in the existing appoint_officer RPC.

CREATE OR REPLACE FUNCTION public.get_chapter_appointment_options(
    p_chapter_id uuid
)
RETURNS TABLE (
    option_type text,
    id uuid,
    label text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_user_id uuid;
    v_actor_person_id uuid;
    v_chapter record;
    v_is_president boolean;
    v_is_chapter_head boolean := false;
    v_leadership_title text;
BEGIN
    v_actor_user_id := auth.uid();

    IF v_actor_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    SELECT profile.person_id
    INTO v_actor_person_id
    FROM public.user_profiles AS profile
    JOIN public.people AS actor
        ON actor.id = profile.person_id
    WHERE profile.auth_user_id = v_actor_user_id
      AND actor.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'No active organizational person record found.';
    END IF;

    SELECT unit.id, unit.name, unit.chapter_level, unit.is_active
    INTO v_chapter
    FROM public.organizational_units AS unit
    WHERE unit.id = p_chapter_id
      AND unit.unit_type = 'chapter';

    IF NOT FOUND OR v_chapter.is_active IS NOT TRUE THEN
        RAISE EXCEPTION 'The chapter does not exist or is inactive.';
    END IF;

    v_leadership_title := CASE v_chapter.chapter_level
        WHEN 'university_school' THEN 'Executive President'
        WHEN 'provincial' THEN 'Provincial Director'
        WHEN 'city' THEN 'City Director'
        WHEN 'municipal' THEN 'Municipal Director'
        ELSE NULL
    END;

    v_is_president := public.is_subang_national_executive_president();

    IF v_is_president IS NOT TRUE THEN
        SELECT EXISTS (
            SELECT 1
            FROM public.role_assignments AS assignment
            JOIN public.positions AS position
                ON position.id = assignment.position_id
            JOIN public.people AS person
                ON person.id = assignment.person_id
            WHERE assignment.person_id = v_actor_person_id
              AND assignment.scope_unit_id = p_chapter_id
              AND assignment.status = 'active'
              AND assignment.starts_on <= CURRENT_DATE
              AND (
                  assignment.ends_on IS NULL
                  OR assignment.ends_on >= CURRENT_DATE
              )
              AND person.is_active = TRUE
              AND position.is_active = TRUE
              AND position.title = v_leadership_title
        )
        INTO v_is_chapter_head;

        IF NOT v_is_chapter_head THEN
            RAISE EXCEPTION 'You are not authorized to manage appointments for this chapter.';
        END IF;
    END IF;

    RETURN QUERY
    SELECT
        'person'::text,
        person.id,
        person.full_name
    FROM public.people AS person
    WHERE person.is_active = TRUE
    ORDER BY person.full_name;

    RETURN QUERY
    SELECT
        'position'::text,
        position.id,
        position.title
    FROM public.positions AS position
    WHERE position.is_active = TRUE
      AND position.scope_type = 'chapter'
      AND (
          position.title = 'Chapter Membership Officer'
          OR (
              v_is_president IS TRUE
              AND position.title = v_leadership_title
          )
      )
    ORDER BY
        CASE WHEN position.title = v_leadership_title THEN 0 ELSE 1 END,
        position.title;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_chapter_appointment_options(uuid)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_chapter_appointment_options(uuid)
TO authenticated;
