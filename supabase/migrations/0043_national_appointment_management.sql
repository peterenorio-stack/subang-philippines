-- 0043 National appointment management options and register
-- Read-only lookup and register RPCs. Appointment writes remain exclusively
-- in the existing authority-checked public.appoint_officer function.

BEGIN;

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
          'Vice President',
          'National Director',
          'HR & Membership Officer',
          'Program Manager'
      )
      AND position.scope_type IN ('national', 'unit', 'program')
    ORDER BY
      CASE position.title
        WHEN 'National Executive Vice President' THEN 1
        WHEN 'Vice President' THEN 2
        WHEN 'National Director' THEN 3
        WHEN 'HR & Membership Officer' THEN 4
        WHEN 'Program Manager' THEN 5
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
      AND assignment.status IN ('active', 'pending')
      AND person.is_active = TRUE
      AND position.is_active = TRUE
      AND unit.is_active = TRUE
      AND assignment.starts_on <= CURRENT_DATE
          OR (
            position.scope_type IN ('national', 'unit', 'program')
            AND assignment.status = 'pending'
            AND person.is_active = TRUE
            AND position.is_active = TRUE
            AND unit.is_active = TRUE
          )
    ORDER BY assignment.starts_on DESC, position.title, person.full_name;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_national_appointment_options()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_appointment_options()
TO authenticated;

REVOKE ALL ON FUNCTION public.get_national_appointments_register()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_appointments_register()
TO authenticated;

COMMIT;
