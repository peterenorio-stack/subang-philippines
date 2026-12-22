-- 0047 Add the National Executive Secretary appointment
-- Keeps the chapter Executive Secretary position separate and unchanged.

BEGIN;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM public.positions
        WHERE title = 'National Executive Secretary'
          AND scope_type <> 'national'
    ) THEN
        RAISE EXCEPTION 'National Executive Secretary already exists with a non-national scope. Review the position catalog before applying this migration.';
    END IF;
END;
$$;

INSERT INTO public.positions (
    title, position_category, scope_type, chapter_type, description, is_active
)
SELECT
    'National Executive Secretary',
    'officer',
    'national',
    NULL,
    'Leads the national executive secretariat, official records, correspondence, and coordination support to the National Executive President.',
    TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM public.positions
    WHERE title = 'National Executive Secretary'
      AND scope_type = 'national'
);

UPDATE public.positions
SET is_active = TRUE
WHERE title = 'National Executive Secretary'
  AND scope_type = 'national'
  AND is_active IS DISTINCT FROM TRUE;

CREATE OR REPLACE FUNCTION public.appoint_officer(
    p_person_id uuid,
    p_position_id uuid,
    p_scope_unit_id uuid,
    p_starts_on date DEFAULT CURRENT_DATE,
    p_ends_on date DEFAULT NULL::date,
    p_appointment_note text DEFAULT NULL::text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_user_id uuid;
    v_actor_person_id uuid;
    v_target_active boolean;
    v_position record;
    v_scope record;
    v_is_president boolean;
    v_authority text;
    v_assignment_id uuid;
    v_initial_status text;
    v_allowed boolean := FALSE;
BEGIN
    v_actor_user_id := auth.uid();
    IF v_actor_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    SELECT profile.person_id
    INTO v_actor_person_id
    FROM public.user_profiles profile
    JOIN public.people actor ON actor.id = profile.person_id
    WHERE profile.auth_user_id = v_actor_user_id
      AND actor.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'No active organizational person record found.';
    END IF;

    SELECT person.is_active INTO v_target_active
    FROM public.people person WHERE person.id = p_person_id;

    IF NOT FOUND OR v_target_active IS NOT TRUE THEN
        RAISE EXCEPTION 'The person must exist and be active.';
    END IF;

    SELECT position.title, position.position_category, position.scope_type,
           position.chapter_type, position.is_active
    INTO v_position
    FROM public.positions position
    WHERE position.id = p_position_id;

    IF NOT FOUND OR v_position.is_active IS NOT TRUE THEN
        RAISE EXCEPTION 'The position does not exist or is inactive.';
    END IF;

    IF v_position.title = 'National Executive President' THEN
        RAISE EXCEPTION 'Presidential succession requires a separate controlled process.';
    END IF;

    IF v_position.title NOT IN (
        'National Executive Vice President', 'National Executive Secretary', 'Vice President', 'National Director',
        'Executive President', 'Provincial Director', 'City Director',
        'Municipal Director', 'HR & Membership Officer', 'Program Manager',
        'Executive Vice President', 'Executive Secretary', 'Deputy Director',
        'Director for Environmental Affairs', 'Director for Community Affairs',
        'Director for Science and Technology', 'Director for Education',
        'Director for Agriculture and Food Systems', 'Director for Communications',
        'Finance Officer', 'Audit Officer', 'Administration and Finance Officer',
        'Resource Generation Officer', 'VP for Environmental Affairs',
        'VP for Community Affairs', 'VP for Science and Technology',
        'VP for Education', 'VP for Agriculture and Food Systems',
        'VP for Communications', 'Deputy Director for Environmental Affairs',
        'Deputy Director for Community Affairs',
        'Deputy Director for Science and Technology',
        'Deputy Director for Education',
        'Deputy Director for Agriculture and Food Systems',
        'Deputy Director for Communications'
    ) THEN
        RAISE EXCEPTION 'This position is not enabled for appointment.';
    END IF;

    SELECT unit.code, unit.name, unit.unit_type, unit.chapter_type,
           unit.chapter_level, unit.city_classification, unit.is_active
    INTO v_scope
    FROM public.organizational_units unit
    WHERE unit.id = p_scope_unit_id;

    IF NOT FOUND OR v_scope.is_active IS NOT TRUE THEN
        RAISE EXCEPTION 'The organizational scope does not exist or is inactive.';
    END IF;

    IF p_starts_on IS NULL THEN
        RAISE EXCEPTION 'An appointment start date is required.';
    END IF;
    IF p_ends_on IS NOT NULL AND p_ends_on < p_starts_on THEN
        RAISE EXCEPTION 'Appointment end date cannot precede start date.';
    END IF;

    v_initial_status := CASE WHEN p_starts_on > CURRENT_DATE THEN 'pending' ELSE 'active' END;

    IF v_position.scope_type = 'national' THEN
        IF v_scope.unit_type <> 'national'
           OR v_scope.code <> 'SUBANG-NATIONAL'
           OR v_position.title NOT IN ('National Executive Vice President', 'National Executive Secretary') THEN
            RAISE EXCEPTION 'Invalid national appointment scope.';
        END IF;
    ELSIF v_position.scope_type = 'unit' THEN
        IF v_scope.unit_type NOT IN ('department', 'geographical_area', 'office') THEN
            RAISE EXCEPTION 'This position requires a valid organizational unit.';
        END IF;
        IF v_position.title = 'Vice President'
           AND v_scope.unit_type NOT IN ('department', 'geographical_area') THEN
            RAISE EXCEPTION 'Vice Presidents must be assigned to a department or geographical area.';
        END IF;
    ELSIF v_position.scope_type = 'chapter' THEN
        IF v_scope.unit_type <> 'chapter'
           OR v_scope.chapter_type IS NULL
           OR v_scope.chapter_level IS NULL THEN
            RAISE EXCEPTION 'A classified chapter scope is required.';
        END IF;

        IF v_position.title IN (
            'Executive President', 'Executive Vice President',
            'Administration and Finance Officer', 'Resource Generation Officer',
            'VP for Environmental Affairs', 'VP for Community Affairs',
            'VP for Science and Technology', 'VP for Education',
            'VP for Agriculture and Food Systems', 'VP for Communications',
            'Deputy Director for Environmental Affairs',
            'Deputy Director for Community Affairs',
            'Deputy Director for Science and Technology',
            'Deputy Director for Education',
            'Deputy Director for Agriculture and Food Systems',
            'Deputy Director for Communications'
        ) AND NOT (
            v_scope.chapter_type = 'university_school'
            AND v_scope.chapter_level = 'university_school'
        ) THEN
            RAISE EXCEPTION 'This position is reserved for University/School Chapters.';
        END IF;

        IF v_position.title IN (
            'Provincial Director', 'City Director', 'Municipal Director',
            'Deputy Director', 'Director for Environmental Affairs',
            'Director for Community Affairs', 'Director for Science and Technology',
            'Director for Education', 'Director for Agriculture and Food Systems',
            'Director for Communications', 'Finance Officer', 'Audit Officer'
        ) AND v_scope.chapter_type <> 'community' THEN
            RAISE EXCEPTION 'This position is reserved for Community Chapters.';
        END IF;

        IF v_position.title = 'Executive President'
           AND NOT (v_scope.chapter_type = 'university_school'
                    AND v_scope.chapter_level = 'university_school') THEN
            RAISE EXCEPTION 'Executive President is reserved for University/School Chapters.';
        END IF;

        IF v_position.chapter_type IS NULL
           OR v_position.chapter_type NOT IN (v_scope.chapter_type, 'shared') THEN
            RAISE EXCEPTION 'The selected position is not applicable to this chapter type.';
        END IF;
        IF v_position.title = 'Provincial Director'
           AND NOT (v_scope.chapter_type = 'community' AND v_scope.chapter_level = 'provincial') THEN
            RAISE EXCEPTION 'Provincial Director requires a provincial community chapter.';
        END IF;
        IF v_position.title = 'City Director'
           AND NOT (v_scope.chapter_type = 'community' AND v_scope.chapter_level = 'city') THEN
            RAISE EXCEPTION 'City Director requires a city community chapter.';
        END IF;
        IF v_position.title = 'Municipal Director'
           AND NOT (v_scope.chapter_type = 'community' AND v_scope.chapter_level = 'municipal') THEN
            RAISE EXCEPTION 'Municipal Director requires a municipal community chapter.';
        END IF;
        IF v_position.title = 'Deputy Director'
           AND NOT (
               v_scope.chapter_type = 'community'
               AND (
                   v_scope.chapter_level = 'provincial'
                   OR (
                       v_scope.chapter_level = 'city'
                       AND v_scope.city_classification IN (
                           'highly_urbanized_city', 'independent_component_city'
                       )
                   )
               )
           ) THEN
            RAISE EXCEPTION 'Community Deputy Director is limited to provincial, HUC, and ICC chapters.';
        END IF;
    ELSIF v_position.scope_type = 'program' THEN
        IF v_position.title <> 'Program Manager' OR v_scope.unit_type <> 'program' THEN
            RAISE EXCEPTION 'Program Manager requires a program scope.';
        END IF;
    ELSE
        RAISE EXCEPTION 'Unsupported position scope type.';
    END IF;

    v_is_president := public.is_subang_national_executive_president();

    IF v_is_president THEN
        v_authority := 'national_executive_president';
    ELSIF v_position.scope_type = 'chapter' THEN
        v_authority := public.chapter_officer_authority(
            v_actor_person_id, p_scope_unit_id, p_position_id
        );
        IF v_authority IS NULL THEN
            RAISE EXCEPTION 'You do not have appointment authority for this position within the selected chapter.';
        END IF;
    ELSE
        RAISE EXCEPTION 'Only the National Executive President may authorize this appointment.';
    END IF;

    INSERT INTO public.role_assignments (
        person_id, position_id, scope_unit_id, appointed_by_person_id,
        starts_on, ends_on, status, appointment_note
    )
    VALUES (
        p_person_id, p_position_id, p_scope_unit_id, v_actor_person_id,
        p_starts_on, p_ends_on, v_initial_status, p_appointment_note
    )
    RETURNING id INTO v_assignment_id;

    INSERT INTO public.audit_logs (
        actor_user_id, action, target_type, target_id, details
    )
    VALUES (
        v_actor_user_id, 'appointment.created', 'role_assignment', v_assignment_id,
        jsonb_build_object(
            'person_id', p_person_id,
            'position_id', p_position_id,
            'position_title', v_position.title,
            'scope_unit_id', p_scope_unit_id,
            'scope_code', v_scope.code,
            'starts_on', p_starts_on,
            'ends_on', p_ends_on,
            'initial_status', v_initial_status,
            'approval_authority', v_authority
        )
    );

    RETURN v_assignment_id;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'This position already has an active holder in the selected organizational scope, or this person already holds the appointment.';
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_national_appointment_options()
RETURNS TABLE (
    option_type text,
    id uuid,
    label text,
    scope_type text,
    unit_type text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
BEGIN
    IF auth.uid() IS NULL
       OR COALESCE(public.is_subang_national_executive_president(), FALSE) IS NOT TRUE THEN
        RAISE EXCEPTION 'Only the National Executive President may access national appointment options.';
    END IF;

    RETURN QUERY
    SELECT 'person'::text, person.id, person.full_name, NULL::text, NULL::text
    FROM public.people person
    WHERE person.is_active = TRUE
    ORDER BY person.full_name;

    RETURN QUERY
    SELECT 'position'::text, position.id, position.title,
           position.scope_type, NULL::text
    FROM public.positions position
    WHERE position.is_active = TRUE
      AND position.title IN (
          'National Executive Vice President',
          'National Executive Secretary',
          'Vice President',
          'National Director',
          'HR & Membership Officer',
          'Program Manager'
      )
      AND position.scope_type IN ('national', 'unit', 'program')
    ORDER BY
      CASE position.title
        WHEN 'National Executive Vice President' THEN 1
        WHEN 'National Executive Secretary' THEN 2
        WHEN 'Vice President' THEN 3
        WHEN 'National Director' THEN 4
        WHEN 'HR & Membership Officer' THEN 5
        WHEN 'Program Manager' THEN 6
        ELSE 10
      END;

    RETURN QUERY
    SELECT 'scope'::text, unit.id, unit.name, NULL::text, unit.unit_type
    FROM public.organizational_units unit
    WHERE unit.is_active = TRUE
      AND (
        (unit.unit_type = 'national' AND unit.code = 'SUBANG-NATIONAL')
        OR unit.unit_type IN ('department', 'geographical_area', 'office', 'program')
      )
    ORDER BY
      CASE unit.unit_type
        WHEN 'national' THEN 1
        WHEN 'department' THEN 2
        WHEN 'geographical_area' THEN 3
        WHEN 'office' THEN 4
        WHEN 'program' THEN 5
        ELSE 10
      END,
      unit.name;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_national_appointments_register()
RETURNS TABLE (
    assignment_id uuid,
    officer_name text,
    position_title text,
    scope_name text,
    scope_type text,
    starts_on date,
    ends_on date,
    appointment_status text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
BEGIN
    IF auth.uid() IS NULL
       OR COALESCE(public.is_subang_national_executive_president(), FALSE) IS NOT TRUE THEN
        RAISE EXCEPTION 'Only the National Executive President may access the national appointments register.';
    END IF;

    RETURN QUERY
    SELECT
        assignment.id,
        person.full_name,
        position.title,
        unit.name,
        position.scope_type,
        assignment.starts_on,
        assignment.ends_on,
        assignment.status
    FROM public.role_assignments assignment
    JOIN public.people person ON person.id = assignment.person_id
    JOIN public.positions position ON position.id = assignment.position_id
    JOIN public.organizational_units unit ON unit.id = assignment.scope_unit_id
    WHERE position.scope_type IN ('national', 'unit', 'program')
      AND person.is_active = TRUE
      AND position.is_active = TRUE
      AND unit.is_active = TRUE
      AND (
        (
          assignment.status = 'active'
          AND assignment.starts_on <= CURRENT_DATE
          AND (assignment.ends_on IS NULL OR assignment.ends_on >= CURRENT_DATE)
        )
        OR
        (
          assignment.status = 'pending'
          AND assignment.starts_on > CURRENT_DATE
        )
      )
    ORDER BY assignment.starts_on DESC, position.title, person.full_name;
END;
$function$;


REVOKE ALL ON FUNCTION public.appoint_officer(uuid, uuid, uuid, date, date, text)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appoint_officer(uuid, uuid, uuid, date, date, text)
TO authenticated;

REVOKE ALL ON FUNCTION public.get_national_appointment_options()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_appointment_options()
TO authenticated;

REVOKE ALL ON FUNCTION public.get_national_appointments_register()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_appointments_register()
TO authenticated;

COMMIT;
