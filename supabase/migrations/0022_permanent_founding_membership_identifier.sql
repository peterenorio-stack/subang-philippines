-- 0022_permanent_founding_membership_identifier.sql
-- Adds a permanent identifier distinct from the global membership-number sequence.
-- Prepared for review; do not apply to the live database without approval.

BEGIN;

CREATE TABLE public.membership_identifiers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    identifier_type text NOT NULL
        CHECK (identifier_type = 'founding'),
    identifier_value text NOT NULL
        CHECK (identifier_value = upper(btrim(identifier_value))
               AND btrim(identifier_value) <> ''),
    display_name text NOT NULL
        CHECK (btrim(display_name) <> ''),
    issued_at timestamptz NOT NULL DEFAULT now(),
    details jsonb NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(details) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT membership_identifiers_type_per_member_unique
        UNIQUE (membership_id, identifier_type)
);

CREATE UNIQUE INDEX membership_identifiers_value_unique
    ON public.membership_identifiers (upper(identifier_value));

ALTER TABLE public.membership_identifiers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.membership_identifiers FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.membership_identifiers IS
    'Permanent special identifiers that are separate from the sequential official membership number.';

CREATE OR REPLACE FUNCTION public.prevent_membership_identifier_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
    RAISE EXCEPTION 'Membership identifiers are permanent and cannot be updated or deleted.';
END;
$function$;

CREATE TRIGGER membership_identifiers_immutable_update_delete
BEFORE UPDATE OR DELETE ON public.membership_identifiers
FOR EACH ROW
EXECUTE FUNCTION public.prevent_membership_identifier_mutation();

CREATE TRIGGER membership_identifiers_immutable_truncate
BEFORE TRUNCATE ON public.membership_identifiers
FOR EACH STATEMENT
EXECUTE FUNCTION public.prevent_membership_identifier_mutation();

DO $block$
DECLARE
    v_membership_id uuid;
    v_category text;
    v_existing_membership_id uuid;
BEGIN
    SELECT m.id, e.membership_category
      INTO v_membership_id, v_category
      FROM public.memberships m
      JOIN public.membership_enrollments e ON e.membership_id = m.id
     WHERE m.membership_number = 'SUB-2026-000007';

    IF v_membership_id IS NULL THEN
        RAISE EXCEPTION 'Founding membership SUB-2026-000007 was not found. No identifier was assigned.';
    END IF;

    IF v_category IS DISTINCT FROM 'Founding President' THEN
        RAISE EXCEPTION 'The verified membership category is not Founding President. No identifier was assigned.';
    END IF;

    SELECT membership_id INTO v_existing_membership_id
      FROM public.membership_identifiers
     WHERE upper(identifier_value) = 'FP-001';

    IF v_existing_membership_id IS NOT NULL
       AND v_existing_membership_id <> v_membership_id THEN
        RAISE EXCEPTION 'FP-001 is already assigned to a different membership.';
    END IF;

    IF EXISTS (
        SELECT 1
          FROM public.membership_identifiers
         WHERE membership_id = v_membership_id
           AND identifier_type = 'founding'
           AND identifier_value <> 'FP-001'
    ) THEN
        RAISE EXCEPTION 'This membership already has a different founding identifier.';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.membership_identifiers
         WHERE membership_id = v_membership_id
           AND identifier_type = 'founding'
           AND identifier_value = 'FP-001'
    ) THEN
        INSERT INTO public.membership_identifiers (
            membership_id, identifier_type, identifier_value, display_name, details
        )
        VALUES (
            v_membership_id,
            'founding',
            'FP-001',
            'Founding President',
            jsonb_build_object(
                'founding_date', '2023-03-20',
                'historical_role', 'Founder and Founding National Executive President',
                'founding_chapter', 'Subang - Cebu Technological University'
            )
        );
    END IF;
END;
$block$;

CREATE OR REPLACE FUNCTION public.get_my_member_account_status()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_user_id uuid := auth.uid();
    v_person_id uuid;
    v_result jsonb;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id INTO v_person_id
      FROM public.user_profiles up
     WHERE up.auth_user_id = v_user_id;

    IF v_person_id IS NOT NULL THEN
        SELECT jsonb_build_object(
            'status', CASE WHEN m.status = 'active' AND pe.is_active THEN 'active' ELSE 'membership_inactive' END,
            'membership_number', m.membership_number,
            'full_name', pe.full_name,
            'preferred_name', pe.preferred_name,
            'chapter_name', ou.name,
            'membership_status', m.status,
            'founding_identifier',
                CASE WHEN mi.id IS NULL THEN NULL
                     ELSE jsonb_build_object(
                         'code', mi.identifier_value,
                         'title', mi.display_name
                     )
                END
        )
          INTO v_result
          FROM public.memberships m
          JOIN public.people pe ON pe.id = m.person_id
          JOIN public.organizational_units ou ON ou.id = m.chapter_unit_id
          LEFT JOIN public.membership_identifiers mi
            ON mi.membership_id = m.id
           AND mi.identifier_type = 'founding'
         WHERE m.person_id = v_person_id;

        IF v_result IS NOT NULL THEN
            RETURN v_result;
        END IF;
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.member_account_activation_requests r
         WHERE r.auth_user_id = v_user_id AND r.status = 'pending'
    ) THEN
        RETURN jsonb_build_object('status', 'pending_review');
    END IF;

    RETURN jsonb_build_object('status', 'not_linked');
END;
$function$;

REVOKE ALL ON FUNCTION public.get_my_member_account_status()
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_member_account_status()
    TO authenticated;

COMMIT;
