-- 0045 Allow legitimate historical national and organizational appointments
-- Migration 0044 added a database trigger that incorrectly blocked past effective dates.
-- Remove that restriction so historical appointments can be accurately recorded.
-- Existing role assignments are not modified.

BEGIN;

DROP TRIGGER IF EXISTS enforce_non_past_national_appointment_start
ON public.role_assignments;

DROP FUNCTION IF EXISTS public.enforce_non_past_national_appointment_start();

COMMIT;
