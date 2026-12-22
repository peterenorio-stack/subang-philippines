-- Preserve the historical-date restriction for chapter appointments only.
-- National, department, geographical-area, office, and program appointments
-- may be entered with their genuine historical effective dates.

CREATE OR REPLACE FUNCTION public.prevent_backdated_appointment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_scope_type text;
BEGIN
    IF NEW.starts_on IS NULL THEN
        RAISE EXCEPTION 'An appointment start date is required.';
    END IF;

    SELECT p.scope_type
      INTO v_scope_type
      FROM public.positions AS p
     WHERE p.id = NEW.position_id;

    IF v_scope_type = 'chapter' AND NEW.starts_on < CURRENT_DATE THEN
        RAISE EXCEPTION 'New chapter appointments cannot have a start date in the past.';
    END IF;

    RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.prevent_backdated_appointment()
FROM PUBLIC, anon, authenticated;

-- The existing appointment_start_date_guard trigger remains in place.
-- The revised function now applies its date restriction only to chapter roles.
