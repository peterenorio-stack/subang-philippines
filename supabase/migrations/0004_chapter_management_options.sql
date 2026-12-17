-- Chapter management dropdown data.
-- This read-only RPC exposes active organizational parent units and active
-- PSGC geographic records to authenticated users. Write operations remain
-- exclusively in the existing permission-checked chapter RPCs.

CREATE OR REPLACE FUNCTION public.get_chapter_management_options()
RETURNS TABLE (
    option_type text,
    id uuid,
    code text,
    name text,
    unit_type text,
    psgc_code text,
    geographic_level text,
    city_classification text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    RETURN QUERY
    SELECT
        'parent'::text,
        ou.id,
        ou.code,
        ou.name,
        ou.unit_type,
        NULL::text,
        NULL::text,
        NULL::text
    FROM public.organizational_units AS ou
    WHERE ou.is_active = TRUE
      AND (
          ou.unit_type = 'geographical_area'
          OR (
              ou.unit_type = 'chapter'
              AND ou.chapter_type = 'community'
              AND ou.chapter_level = 'provincial'
          )
      )
      AND public.has_permission('organization.manage', ou.id)

    UNION ALL

    SELECT
        'geography'::text,
        NULL::uuid,
        NULL::text,
        gu.name,
        NULL::text,
        gu.psgc_code,
        gu.geographic_level,
        gu.city_classification
    FROM public.philippine_geographic_units AS gu
    WHERE gu.is_active = TRUE
      AND gu.geographic_level IN ('province', 'city', 'municipality');
END;
$function$;

REVOKE ALL ON FUNCTION public.get_chapter_management_options() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_chapter_management_options() TO authenticated;

-- Include is_active in the hierarchy guard so reactivation revalidates
-- the chapter's parent and geographic assignment before restoring it.
DROP TRIGGER IF EXISTS chapter_parent_hierarchy_guard
ON public.organizational_units;

CREATE TRIGGER chapter_parent_hierarchy_guard
BEFORE INSERT OR UPDATE OF
    unit_type,
    chapter_type,
    chapter_level,
    city_classification,
    parent_id,
    geographic_psgc_code,
    is_active
ON public.organizational_units
FOR EACH ROW
EXECUTE FUNCTION public.enforce_chapter_parent_hierarchy();

-- Inactive chapters are only exposed to users who can manage that chapter.
CREATE OR REPLACE FUNCTION public.get_inactive_chapters_for_management()
RETURNS TABLE (
    id uuid,
    code text,
    name text,
    chapter_level text,
    geographic_psgc_code text,
    parent_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
    SELECT
        ou.id,
        ou.code,
        ou.name,
        ou.chapter_level,
        ou.geographic_psgc_code,
        ou.parent_id
    FROM public.organizational_units AS ou
    WHERE ou.unit_type = 'chapter'
      AND ou.is_active = FALSE
      AND public.has_permission('organization.manage', ou.id);
$function$;

REVOKE ALL ON FUNCTION public.get_inactive_chapters_for_management() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_inactive_chapters_for_management() TO authenticated;
