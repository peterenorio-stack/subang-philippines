-- 0044 Enforce non-past start dates for new national and organizational appointments
-- Protects the rule at the database layer, including calls outside the web form.

BEGIN;

CREATE OR REPLACE FUNCTION public.enforce_non_past_national_appointment_start()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_scope_type text;
BEGIN
    SELECT position.scope_type
    INTO v_scope_type
    FROM public.positions position
    WHERE position.id = NEW.position_id;

    IF v_scope_type IN ('national', 'unit', 'program')
       AND NEW.starts_on < CURRENT_DATE THEN
        RAISE EXCEPTION 'A new national or organizational appointment cannot have a start date in the past. Choose today or a future date.';
    END IF;

    RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS enforce_non_past_national_appointment_start
ON public.role_assignments;

CREATE TRIGGER enforce_non_past_national_appointment_start
BEFORE INSERT ON public.role_assignments
FOR EACH ROW
EXECUTE FUNCTION public.enforce_non_past_national_appointment_start();

REVOKE ALL ON FUNCTION public.enforce_non_past_national_appointment_start()
FROM PUBLIC, anon, authenticated;

COMMIT;
