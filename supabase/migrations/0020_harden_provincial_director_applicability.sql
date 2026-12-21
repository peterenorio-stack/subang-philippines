-- 0020_harden_provincial_director_applicability.sql
-- Require the Provincial Director position itself to be applicable
-- to the ancestor province before delegated authority is recognized.
-- This is a targeted hardening of the shared appointment/termination
-- authority resolver. It does not change the approved delegation policy.

BEGIN;

CREATE OR REPLACE FUNCTION public.chapter_officer_authority(
    p_actor_person_id uuid,
    p_target_scope_unit_id uuid,
    p_target_position_id uuid
)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_target RECORD;
    v_head_title text;
BEGIN
    IF p_actor_person_id IS NULL
       OR p_target_scope_unit_id IS NULL
       OR p_target_position_id IS NULL THEN
        RETURN NULL;
    END IF;

    SELECT
        u.id, u.parent_id, u.chapter_type, u.chapter_level,
        u.city_classification, u.unit_type, u.is_active,
        p.id AS position_id, p.title AS position_title,
        p.scope_type, p.chapter_type AS position_chapter_type,
        p.is_active AS position_active
    INTO v_target
    FROM public.organizational_units u
    CROSS JOIN public.positions p
    WHERE u.id = p_target_scope_unit_id
      AND p.id = p_target_position_id;

    IF NOT FOUND THEN
        RETURN NULL;
    END IF;

    IF v_target.unit_type <> 'chapter'
       OR v_target.is_active IS NOT TRUE
       OR v_target.scope_type <> 'chapter'
       OR v_target.position_active IS NOT TRUE
       OR v_target.chapter_type IS NULL
       OR v_target.chapter_level IS NULL
       OR v_target.chapter_type NOT IN ('community', 'university_school') THEN
        RETURN NULL;
    END IF;

    v_head_title := CASE v_target.chapter_level
        WHEN 'university_school' THEN 'Executive President'
        WHEN 'provincial' THEN 'Provincial Director'
        WHEN 'city' THEN 'City Director'
        WHEN 'municipal' THEN 'Municipal Director'
        ELSE NULL
    END;

    -- Apply the catalog's chapter applicability to both appointment and termination.
    IF v_target.position_chapter_type IS NULL
       OR v_target.position_chapter_type NOT IN (v_target.chapter_type, 'shared') THEN
        RETURN NULL;
    END IF;

    -- Enforce chapter-type boundaries centrally, including for termination.
    IF v_target.chapter_type = 'community'
       AND v_target.position_title NOT IN (
           'Provincial Director', 'City Director', 'Municipal Director',
           'Deputy Director', 'Executive Secretary', 'HR & Membership Officer',
           'Director for Environmental Affairs', 'Director for Community Affairs',
           'Director for Science and Technology', 'Director for Education',
           'Director for Agriculture and Food Systems', 'Director for Communications',
           'Finance Officer', 'Audit Officer'
       ) THEN
        RETURN NULL;
    END IF;

    IF v_target.chapter_type = 'university_school'
       AND v_target.position_title NOT IN (
           'Executive President', 'Executive Vice President', 'Executive Secretary',
           'Administration and Finance Officer', 'Resource Generation Officer',
           'HR & Membership Officer', 'VP for Environmental Affairs',
           'VP for Community Affairs', 'VP for Science and Technology',
           'VP for Education', 'VP for Agriculture and Food Systems',
           'VP for Communications', 'Deputy Director for Environmental Affairs',
           'Deputy Director for Community Affairs',
           'Deputy Director for Science and Technology',
           'Deputy Director for Education',
           'Deputy Director for Agriculture and Food Systems',
           'Deputy Director for Communications'
       ) THEN
        RETURN NULL;
    END IF;

    IF v_target.position_title = 'Deputy Director'
       AND NOT (
           v_target.chapter_level = 'provincial'
           OR (
               v_target.chapter_level = 'city'
               AND v_target.city_classification IN (
                   'highly_urbanized_city', 'independent_component_city'
               )
           )
       ) THEN
        RETURN NULL;
    END IF;

    -- Chapter-head positions must match the target chapter's actual level.
    -- This protects both appointment and termination workflows from legacy
    -- or malformed assignments that pair a leadership title with the wrong scope.
    IF (
        (v_target.position_title = 'Provincial Director'
         AND v_target.chapter_level <> 'provincial')
        OR
        (v_target.position_title = 'City Director'
         AND v_target.chapter_level <> 'city')
        OR
        (v_target.position_title = 'Municipal Director'
         AND v_target.chapter_level <> 'municipal')
        OR
        (v_target.position_title = 'Executive President'
         AND NOT (
             v_target.chapter_type = 'university_school'
             AND v_target.chapter_level = 'university_school'
         ))
        OR
        (v_target.chapter_type = 'university_school'
         AND v_target.chapter_level <> 'university_school')
    ) THEN
        RETURN NULL;
    END IF;

    -- An incumbent chapter head may appoint ordinary subordinate positions
    -- in that exact chapter, but may not appoint their own successor.
    IF v_head_title IS NOT NULL
       AND v_target.position_title <> v_head_title
       AND EXISTS (
            SELECT 1
            FROM public.role_assignments ra
            JOIN public.positions ap ON ap.id = ra.position_id
            JOIN public.people person ON person.id = ra.person_id
            JOIN public.organizational_units au ON au.id = ra.scope_unit_id
            WHERE ra.person_id = p_actor_person_id
              AND ra.scope_unit_id = p_target_scope_unit_id
              AND ra.status = 'active'
              AND ra.starts_on <= CURRENT_DATE
              AND (ra.ends_on IS NULL OR ra.ends_on >= CURRENT_DATE)
              AND person.is_active = TRUE
              AND ap.is_active = TRUE
              AND au.is_active = TRUE
              AND ap.title = v_head_title
              AND ap.scope_type = 'chapter'
              AND ap.chapter_type IN (au.chapter_type, 'shared')
              AND au.unit_type = 'chapter'
       ) THEN
        RETURN 'local_chapter_head';
    END IF;

    -- Provincial Directors have delegated authority only over the leadership
    -- of subordinate municipal and component-city chapters in their province.
    -- HUC and ICC leadership remain reserved to the NEP.
    IF (
        (v_target.position_title = 'Municipal Director'
         AND v_target.chapter_type = 'community'
         AND v_target.chapter_level = 'municipal')
        OR
        (v_target.position_title = 'City Director'
         AND v_target.chapter_type = 'community'
         AND v_target.chapter_level = 'city'
         AND v_target.city_classification = 'component_city')
    ) THEN
        IF EXISTS (
            WITH RECURSIVE ancestors AS (
                SELECT u.id, u.parent_id, ARRAY[u.id] AS path
                FROM public.organizational_units u
                WHERE u.id = p_target_scope_unit_id
                UNION ALL
                SELECT parent.id, parent.parent_id, child.path || parent.id
                FROM public.organizational_units parent
                JOIN ancestors child ON child.parent_id = parent.id
                WHERE NOT parent.id = ANY(child.path)
            )
            SELECT 1
            FROM ancestors a
            JOIN public.role_assignments ra ON ra.scope_unit_id = a.id
            JOIN public.positions ap ON ap.id = ra.position_id
            JOIN public.people person ON person.id = ra.person_id
            JOIN public.organizational_units province ON province.id = ra.scope_unit_id
            WHERE ra.person_id = p_actor_person_id
              AND ra.status = 'active'
              AND ra.starts_on <= CURRENT_DATE
              AND (ra.ends_on IS NULL OR ra.ends_on >= CURRENT_DATE)
              AND ap.title = 'Provincial Director'
              AND ap.scope_type = 'chapter'
              AND ap.is_active = TRUE
              AND ap.chapter_type IN (province.chapter_type, 'shared')
              AND person.is_active = TRUE
              AND province.is_active = TRUE
              AND province.unit_type = 'chapter'
              AND province.chapter_type = 'community'
              AND province.chapter_level = 'provincial'
        ) THEN
            RETURN 'provincial_director_delegation';
        END IF;
    END IF;

    RETURN NULL;
END;
$function$;

COMMIT;
