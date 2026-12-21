-- 0035_member_profile_photos.sql
-- Private member-owned profile photos with a strict 1 MB upload limit.

BEGIN;

ALTER TABLE public.user_profiles
    ADD COLUMN IF NOT EXISTS profile_photo_path text;

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'member-profile-photos',
    'member-profile-photos',
    false,
    1048576,
    ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 1048576,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']::text[];

DROP POLICY IF EXISTS "Members can view their own profile photos" ON storage.objects;
CREATE POLICY "Members can view their own profile photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'member-profile-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);

DROP POLICY IF EXISTS "Members can upload their own profile photos" ON storage.objects;
CREATE POLICY "Members can upload their own profile photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'member-profile-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);

DROP POLICY IF EXISTS "Members can delete their own profile photos" ON storage.objects;
CREATE POLICY "Members can delete their own profile photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'member-profile-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);

CREATE OR REPLACE FUNCTION public.get_my_profile_photo_path()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_path text;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.profile_photo_path
      INTO v_path
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id
      JOIN public.memberships m ON m.person_id = pe.id
     WHERE up.auth_user_id = v_user_id
       AND pe.is_active = TRUE
       AND m.status = 'active'
     LIMIT 1;

    RETURN v_path;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_profile_photo_path()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_profile_photo_path()
    TO authenticated;

CREATE OR REPLACE FUNCTION public.set_my_profile_photo_path(p_path text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_previous_path text;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    IF p_path IS NULL
       OR p_path !~ ('^' || v_user_id::text || '/[A-Za-z0-9._-]+\.(jpg|png|webp)$') THEN
        RAISE EXCEPTION 'The profile photo path is invalid.';
    END IF;

    SELECT up.profile_photo_path
      INTO v_previous_path
      FROM public.user_profiles up
      JOIN public.people pe ON pe.id = up.person_id
      JOIN public.memberships m ON m.person_id = pe.id
     WHERE up.auth_user_id = v_user_id
       AND pe.is_active = TRUE
       AND m.status = 'active'
     LIMIT 1
     FOR UPDATE OF up;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'An active member account is required.';
    END IF;

    UPDATE public.user_profiles
       SET profile_photo_path = p_path,
           updated_at = now()
     WHERE auth_user_id = v_user_id;

    RETURN v_previous_path;
END;
$function$;

REVOKE ALL ON FUNCTION public.set_my_profile_photo_path(text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_my_profile_photo_path(text)
    TO authenticated;

COMMIT;
