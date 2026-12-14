-- Prevent newly created appointments from being backdated.
-- Existing historical assignments are not changed.
-- This guard also protects inserts made outside the application UI.

CREATE OR REPLACE FUNCTION public.prevent_backdated_appointment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
BEGIN
    IF NEW.starts_on IS NULL THEN
        RAISE EXCEPTION 'An appointment start date is required.';
    END IF;

    IF NEW.starts_on < CURRENT_DATE THEN
        RAISE EXCEPTION 'New appointments cannot have a start date in the past.';
    END IF;

    RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.prevent_backdated_appointment()
FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS appointment_start_date_guard
ON public.role_assignments;

CREATE TRIGGER appointment_start_date_guard
BEFORE INSERT ON public.role_assignments
FOR EACH ROW
EXECUTE FUNCTION public.prevent_backdated_appointment();
