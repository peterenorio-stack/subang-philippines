-- Chapter officer appointment creation.
-- Existing reservation and lifecycle functions remain unchanged.

CREATE OR REPLACE FUNCTION public.create_chapter_officer_appointment(
    p_person_id uuid,
    p_position_id uuid,
    p_chapter_id uuid,
    p_starts_on date,
    p_ends_on date DEFAULT NULL,
    p_appointment_note text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_user_id uuid := auth.uid();
    v_actor_person_id uuid;
    v_chapter record;
    v_position record;
    v_assignment_id uuid;
    v_is_president boolean;
    v_is_chapter_head boolean := false;
    v_new_status text;
BEGIN
    IF v_actor_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    SELECT profile.person_id
    INTO v_actor_person_id
    FROM public.user_profiles AS profile
    JOIN public.people AS person
      ON person.id = profile.person_id
    WHERE profile.auth_user_id = v_actor_user_id
      AND person.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'No active organizational person record found.';
    END IF;

    IF p_person_id IS NULL
       OR p_position_id IS NULL
       OR p_chapter_id IS NULL
       OR p_starts_on IS NULL THEN
        RAISE EXCEPTION 'Person, position, chapter, and start date are required.';
    END IF;

    IF p_starts_on < CURRENT_DATE THEN
        RAISE EXCEPTION 'A new appointment cannot have a start date in the past.';
    END IF;

    IF p_ends_on IS NOT NULL AND p_ends_on < p_starts_on THEN
        RAISE EXCEPTION 'Appointment end date cannot precede start date.';
    END IF;

    SELECT
        unit.id,
        unit.name,
        unit.code,
        unit.chapter_level,
        unit.is_active
    INTO v_chapter
    FROM public.organizational_units AS unit
    WHERE unit.id = p_chapter_id
      AND unit.unit_type = 'chapter'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'The selected chapter does not exist.';
    END IF;

    IF v_chapter.is_active IS NOT TRUE THEN
        RAISE EXCEPTION 'An active chapter must be selected.';
    END IF;

    SELECT
        position.id,
        position.title,
        position.scope_type,
        position.is_active
    INTO v_position
    FROM public.positions AS position
    WHERE position.id = p_position_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'The selected position does not exist.';
    END IF;

    IF v_position.is_active IS NOT TRUE THEN
        RAISE EXCEPTION 'An active position must be selected.';
    END IF;

    IF v_position.scope_type <> 'chapter' THEN
        RAISE EXCEPTION 'The selected position is not a chapter-level position.';
    END IF;

    -- Only the designated leadership position for this chapter level,
    -- plus Chapter Membership Officer, may be appointed to the chapter.
    IF v_position.title <> 'Chapter Membership Officer'
       AND NOT (
           (v_chapter.chapter_level = 'university_school'
               AND v_position.title = 'Executive President')
           OR (v_chapter.chapter_level = 'provincial'
               AND v_position.title = 'Provincial Director')
           OR (v_chapter.chapter_level = 'city'
               AND v_position.title = 'City Director')
           OR (v_chapter.chapter_level = 'municipal'
               AND v_position.title = 'Municipal Director')
       ) THEN
        RAISE EXCEPTION 'The selected position is not valid for this chapter level.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.people AS person
        WHERE person.id = p_person_id
          AND person.is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'The selected person is not active or does not exist.';
    END IF;

    v_is_president := public.is_subang_national_executive_president();

    IF NOT v_is_president THEN
        -- Chapter-level authority is intentionally limited to appointing
        -- the Chapter Membership Officer within the caller's own chapter.
        IF v_position.title <> 'Chapter Membership Officer' THEN
            RAISE EXCEPTION 'Only the National Executive President may appoint this chapter position.';
        END IF;

        SELECT EXISTS (
            SELECT 1
            FROM public.role_assignments AS head_assignment
            JOIN public.positions AS head_position
              ON head_position.id = head_assignment.position_id
            JOIN public.people AS head_person
              ON head_person.id = head_assignment.person_id
            WHERE head_assignment.person_id = v_actor_person_id
              AND head_assignment.scope_unit_id = p_chapter_id
              AND head_assignment.status = 'active'
              AND head_assignment.starts_on <= CURRENT_DATE
              AND (
                  head_assignment.ends_on IS NULL
                  OR head_assignment.ends_on >= CURRENT_DATE
              )
              AND head_person.is_active = TRUE
              AND head_position.is_active = TRUE
              AND head_position.title = CASE v_chapter.chapter_level
                  WHEN 'university_school' THEN 'Executive President'
                  WHEN 'provincial' THEN 'Provincial Director'
                  WHEN 'city' THEN 'City Director'
                  WHEN 'municipal' THEN 'Municipal Director'
                  ELSE NULL
              END
        )
        INTO v_is_chapter_head;

        IF NOT v_is_chapter_head THEN
            RAISE EXCEPTION 'Only the National Executive President or authorized head of this chapter may appoint its Membership Officer.';
        END IF;
    END IF;

    v_new_status := CASE
        WHEN p_starts_on > CURRENT_DATE THEN 'pending'
        ELSE 'active'
    END;

    INSERT INTO public.role_assignments (
        person_id,
        position_id,
        scope_unit_id,
        appointed_by_person_id,
        starts_on,
        ends_on,
        status,
        appointment_note
    )
    VALUES (
        p_person_id,
        p_position_id,
        p_chapter_id,
        v_actor_person_id,
        p_starts_on,
        p_ends_on,
        v_new_status,
        NULLIF(btrim(p_appointment_note), '')
    )
    RETURNING id INTO v_assignment_id;

    INSERT INTO public.audit_logs (
        actor_user_id,
        action,
        target_type,
        target_id,
        details
    )
    VALUES (
        v_actor_user_id,
        'appointment.created',
        'role_assignment',
        v_assignment_id,
        jsonb_build_object(
            'person_id', p_person_id,
            'position_id', p_position_id,
            'position_title', v_position.title,
            'chapter_id', p_chapter_id,
            'chapter_code', v_chapter.code,
            'chapter_name', v_chapter.name,
            'starts_on', p_starts_on,
            'ends_on', p_ends_on,
            'status', v_new_status,
            'appointment_note', NULLIF(btrim(p_appointment_note), '')
        )
    );

    RETURN v_assignment_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_chapter_officer_appointment(
    uuid, uuid, uuid, date, date, text
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_chapter_officer_appointment(
    uuid, uuid, uuid, date, date, text
) TO authenticated;
