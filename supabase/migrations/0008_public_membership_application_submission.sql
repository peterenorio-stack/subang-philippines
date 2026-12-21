-- 0008_public_membership_application_submission.sql
-- Secure public submission RPC and public-safe active chapter selector.
-- Apply manually in Supabase SQL Editor after review.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_public_membership_chapters()
RETURNS TABLE (
    chapter_id uuid,
    chapter_code text,
    chapter_name text,
    chapter_level text,
    geographic_name text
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
        pgu.name
    FROM public.organizational_units ou
    LEFT JOIN public.philippine_geographic_units pgu
        ON pgu.psgc_code = ou.geographic_psgc_code
    WHERE ou.unit_type = 'chapter'
      AND ou.is_active = TRUE
    ORDER BY ou.name;
$function$;

REVOKE ALL ON FUNCTION public.get_public_membership_chapters()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_membership_chapters()
    TO anon, authenticated;


CREATE OR REPLACE FUNCTION public.submit_public_membership_application(
    p_preferred_chapter_unit_id uuid,
    p_submitted_details jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_full_name text;
    v_email text;
    v_person_id uuid;
    v_application_id uuid;
    v_application_number text;
    v_submitted_at timestamptz;
    v_today_manila date;
    v_required_key text;
BEGIN
    v_today_manila := (now() AT TIME ZONE 'Asia/Manila')::date;

    IF p_preferred_chapter_unit_id IS NULL THEN
        RAISE EXCEPTION 'Please select your preferred Subang chapter.';
    END IF;

    IF p_submitted_details IS NULL
       OR jsonb_typeof(p_submitted_details) <> 'object' THEN
        RAISE EXCEPTION 'Invalid application details.';
    END IF;

    v_full_name := btrim(COALESCE(p_submitted_details->>'fullName', ''));
    v_email := lower(btrim(COALESCE(p_submitted_details->>'emailAddress', '')));

    IF length(v_full_name) < 2 OR length(v_full_name) > 200 THEN
        RAISE EXCEPTION 'Please provide a valid full name.';
    END IF;

    IF length(v_email) > 254
       OR v_email !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9-]+(\.[A-Z0-9-]+)+$' THEN
        RAISE EXCEPTION 'Please provide a valid email address.';
    END IF;

    FOREACH v_required_key IN ARRAY ARRAY[
        'dateOfBirth',
        'placeOfBirth',
        'nationality',
        'civilStatus',
        'gender',
        'residentialAddress',
        'permanentAddress',
        'barangay',
        'cityMunicipality',
        'postalCode',
        'province',
        'phoneNumber',
        'emergencyContactName',
        'emergencyContactPhone',
        'emergencyContactRelationship',
        'idType',
        'idNumber',
        'issuingAuthority',
        'dateIssued',
        'dateOfExpiry',
        'currentOccupation',
        'highestEducationalAttainment',
        'reasonForJoining',
        'declarationSignature',
        'declarationDate',
        'consentSignature',
        'consentDate'
    ] LOOP
        IF length(btrim(COALESCE(p_submitted_details->>v_required_key, ''))) = 0 THEN
            RAISE EXCEPTION 'A required application field is missing: %.', v_required_key;
        END IF;
    END LOOP;

    IF COALESCE(p_submitted_details->>'declarationAgreement', '') NOT IN ('on', 'true', 'yes')
       OR COALESCE(p_submitted_details->>'privacyConsent', '') NOT IN ('on', 'true', 'yes') THEN
        RAISE EXCEPTION 'Both the declaration and privacy consent are required.';
    END IF;

    IF length(p_submitted_details::text) > 100000 THEN
        RAISE EXCEPTION 'The submitted application is too large.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.organizational_units ou
        WHERE ou.id = p_preferred_chapter_unit_id
          AND ou.unit_type = 'chapter'
          AND ou.is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'The selected chapter is unavailable. Please choose an active chapter.';
    END IF;

    -- Serialize submissions using the normalized email address. This prevents
    -- concurrent requests from creating duplicate person records for one email.
    PERFORM pg_advisory_xact_lock(hashtextextended(v_email, 731904));

    -- Reuse the applicant identity from a prior application with the same email.
    SELECT ma.person_id
    INTO v_person_id
    FROM public.membership_applications ma
    JOIN public.membership_application_details mad
      ON mad.application_id = ma.id
    WHERE lower(btrim(mad.submitted_details->>'emailAddress')) = v_email
    ORDER BY ma.submitted_at DESC, ma.created_at DESC
    LIMIT 1;

    IF v_person_id IS NULL THEN
        INSERT INTO public.people (full_name, is_active)
        VALUES (v_full_name, TRUE)
        RETURNING id INTO v_person_id;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.memberships m
        WHERE m.person_id = v_person_id
    ) THEN
        RAISE EXCEPTION 'Our records indicate that this applicant already has a Subang membership. Please contact HR/Membership for assistance.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.membership_applications ma
        WHERE ma.person_id = v_person_id
          AND ma.status NOT IN ('rejected', 'withdrawn')
    ) THEN
        RAISE EXCEPTION 'An application for this email address is already on record and has not been closed. Please contact HR/Membership for assistance.';
    END IF;

    v_application_id := gen_random_uuid();
    v_application_number :=
        'SUB-APP-' ||
        to_char(v_today_manila, 'YYYY') ||
        '-' ||
        upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

    INSERT INTO public.membership_applications (
        id,
        person_id,
        chapter_unit_id,
        preferred_chapter_unit_id,
        application_number,
        status,
        submitted_at
    )
    VALUES (
        v_application_id,
        v_person_id,
        p_preferred_chapter_unit_id,
        p_preferred_chapter_unit_id,
        v_application_number,
        'submitted',
        now()
    )
    RETURNING submitted_at INTO v_submitted_at;

    INSERT INTO public.membership_application_details (
        application_id,
        submitted_details
    )
    VALUES (
        v_application_id,
        p_submitted_details
    );

    INSERT INTO public.membership_application_events (
        application_id,
        actor_person_id,
        event_type,
        previous_status,
        new_status,
        description,
        details
    )
    VALUES (
        v_application_id,
        NULL,
        'application_submitted',
        NULL,
        'submitted',
        'Public membership application submitted.',
        jsonb_build_object(
            'preferred_chapter_unit_id', p_preferred_chapter_unit_id,
            'submission_channel', 'public_website'
        )
    );

    RETURN jsonb_build_object(
        'application_id', v_application_id,
        'application_number', v_application_number,
        'submitted_at', v_submitted_at,
        'status', 'submitted'
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_public_membership_application(uuid, jsonb)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_public_membership_application(uuid, jsonb)
    TO anon;

COMMIT;
