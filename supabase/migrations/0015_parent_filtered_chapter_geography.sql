-- Narrow chapter geographic choices to the selected parent geography.
-- The parent option carries its own PSGC code; geography options carry their
-- immediate parent PSGC code so the client can present dependent choices.

DROP FUNCTION IF EXISTS public.get_chapter_management_options();

CREATE FUNCTION public.get_chapter_management_options()
RETURNS TABLE (
    option_type text,
    id uuid,
    code text,
    name text,
    unit_type text,
    psgc_code text,
    parent_psgc_code text,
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
        ou.geographic_psgc_code,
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
        gu.parent_psgc_code,
        gu.geographic_level,
        gu.city_classification
    FROM public.philippine_geographic_units AS gu
    WHERE gu.is_active = TRUE
      AND gu.geographic_level IN ('province', 'city', 'municipality');
END;
$function$;

REVOKE ALL ON FUNCTION public.get_chapter_management_options() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_chapter_management_options() TO authenticated;
