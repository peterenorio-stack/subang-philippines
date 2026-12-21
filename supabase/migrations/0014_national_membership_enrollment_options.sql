-- 0014_national_membership_enrollment_options.sql
-- Secure President-only lookup options for the national enrollment workspace.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_national_membership_enrollment_chapters()
RETURNS TABLE (
    chapter_id uuid,
    chapter_code text,
    chapter_name text,
    chapter_level text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_national_unit_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND pe.is_active = TRUE;

    IF v_actor_person_id IS NULL OR NOT public.is_subang_national_executive_president() THEN
        RAISE EXCEPTION 'Only the National Executive President may access enrollment options.';
    END IF;

    SELECT id INTO v_national_unit_id
    FROM public.organizational_units
    WHERE code = 'SUBANG-NATIONAL'
      AND unit_type = 'national'
      AND is_active = TRUE;

    IF v_national_unit_id IS NULL
       OR NOT public.has_permission('memberships.approve', v_national_unit_id) THEN
        RAISE EXCEPTION 'The required national membership approval permission is missing.';
    END IF;

    RETURN QUERY
    SELECT ou.id, ou.code, ou.name, ou.chapter_level
    FROM public.organizational_units ou
    WHERE ou.unit_type = 'chapter'
      AND ou.is_active = TRUE
      AND EXISTS (
          WITH RECURSIVE ancestors AS (
              SELECT parent.id, parent.parent_id, parent.is_active,
                     ARRAY[parent.id] AS visited, FALSE AS cycle_detected
              FROM public.organizational_units parent
              WHERE parent.id = ou.id
              UNION ALL
              SELECT parent.id, parent.parent_id, parent.is_active,
                     child.visited || parent.id,
                     parent.id = ANY(child.visited)
              FROM public.organizational_units parent
              JOIN ancestors child ON parent.id = child.parent_id
              WHERE NOT child.cycle_detected
          )
          SELECT 1
          FROM ancestors
          HAVING bool_and(is_active)
             AND bool_or(id = v_national_unit_id)
             AND NOT bool_or(cycle_detected)
      )
    ORDER BY ou.name;
END;
$function$;

CREATE OR REPLACE FUNCTION public.search_people_for_membership_enrollment(
    p_search text,
    p_limit integer DEFAULT 20
)
RETURNS TABLE (
    person_id uuid,
    full_name text,
    preferred_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_national_unit_id uuid;
    v_search text;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND pe.is_active = TRUE;

    IF v_actor_person_id IS NULL OR NOT public.is_subang_national_executive_president() THEN
        RAISE EXCEPTION 'Only the National Executive President may search people for enrollment.';
    END IF;

    SELECT id INTO v_national_unit_id
    FROM public.organizational_units
    WHERE code = 'SUBANG-NATIONAL'
      AND unit_type = 'national'
      AND is_active = TRUE;

    IF v_national_unit_id IS NULL
       OR NOT public.has_permission('memberships.approve', v_national_unit_id) THEN
        RAISE EXCEPTION 'The required national membership approval permission is missing.';
    END IF;

    v_search := btrim(COALESCE(p_search, ''));
    IF length(v_search) < 2 THEN
        RAISE EXCEPTION 'Enter at least two characters to search.';
    END IF;

    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
        RAISE EXCEPTION 'Search limit must be between 1 and 50.';
    END IF;

    RETURN QUERY
    SELECT pe.id, pe.full_name, pe.preferred_name
    FROM public.people pe
    WHERE pe.is_active = TRUE
      AND pe.full_name ILIKE '%' || v_search || '%'
      AND NOT EXISTS (
          SELECT 1 FROM public.memberships m WHERE m.person_id = pe.id
      )
    ORDER BY pe.full_name
    LIMIT p_limit;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_national_membership_enrollment_chapters()
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_national_membership_enrollment_chapters()
TO authenticated;

REVOKE ALL ON FUNCTION public.search_people_for_membership_enrollment(text, integer)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_people_for_membership_enrollment(text, integer)
TO authenticated;

COMMIT;
