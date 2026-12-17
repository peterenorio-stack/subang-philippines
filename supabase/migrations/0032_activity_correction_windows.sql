-- 0032_activity_correction_windows.sql
-- Protect completed activity records behind an explicitly opened, audited correction window.

BEGIN;

ALTER TABLE public.activities
  ADD COLUMN correction_window_open boolean NOT NULL DEFAULT false;

ALTER TABLE public.activities
  ADD CONSTRAINT activities_correction_window_completed_check
  CHECK (correction_window_open = false OR status = 'completed');

COMMENT ON COLUMN public.activities.correction_window_open IS
  'When true, authorized executives may make audited corrections to a completed activity. Completed activities default to locked.';

CREATE OR REPLACE FUNCTION public.guard_completed_activity_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_activity_id uuid;
  v_locked boolean;
BEGIN
  IF TG_TABLE_NAME = 'service_hour_records' THEN
    IF TG_OP = 'INSERT' THEN
      v_activity_id := NEW.activity_id;
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.activity_id IS NOT DISTINCT FROM OLD.activity_id THEN
        RETURN NEW;
      END IF;
      v_activity_id := NEW.activity_id;
    ELSE
      v_activity_id := OLD.activity_id;
    END IF;
  ELSE
    IF TG_OP = 'INSERT' THEN
      v_activity_id := NEW.activity_id;
    ELSIF TG_OP = 'DELETE' THEN
      v_activity_id := OLD.activity_id;
    ELSE
      IF NEW.activity_id IS DISTINCT FROM OLD.activity_id THEN
        RAISE EXCEPTION 'An activity record cannot be moved to another activity.';
      END IF;
      v_activity_id := NEW.activity_id;
    END IF;
  END IF;

  IF v_activity_id IS NULL THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;

  SELECT (a.status = 'completed' AND NOT a.correction_window_open)
    INTO v_locked
  FROM public.activities a
  WHERE a.id = v_activity_id;

  IF COALESCE(v_locked, false) THEN
    RAISE EXCEPTION 'This activity is completed and locked. An authorized executive must open its correction window before changing its records.';
  END IF;

  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.guard_completed_activity_mutation()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER activity_participants_correction_guard
BEFORE INSERT OR UPDATE OR DELETE ON public.activity_participants
FOR EACH ROW EXECUTE FUNCTION public.guard_completed_activity_mutation();

CREATE TRIGGER activity_attendance_sessions_correction_guard
BEFORE INSERT OR UPDATE OR DELETE ON public.activity_attendance_sessions
FOR EACH ROW EXECUTE FUNCTION public.guard_completed_activity_mutation();

CREATE TRIGGER activity_attendance_records_correction_guard
BEFORE INSERT OR UPDATE OR DELETE ON public.activity_attendance_records
FOR EACH ROW EXECUTE FUNCTION public.guard_completed_activity_mutation();

CREATE TRIGGER service_hour_records_activity_correction_guard
BEFORE INSERT OR UPDATE OR DELETE ON public.service_hour_records
FOR EACH ROW EXECUTE FUNCTION public.guard_completed_activity_mutation();

CREATE OR REPLACE FUNCTION public.guard_completed_activity_details()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
  IF OLD.status = 'completed'
     AND NOT OLD.correction_window_open
     AND (to_jsonb(NEW) - ARRAY['correction_window_open', 'updated_at'])
         IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['correction_window_open', 'updated_at'])
  THEN
    RAISE EXCEPTION 'This activity is completed and locked. Open its correction window before changing activity details.';
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.guard_completed_activity_details()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER activities_completed_details_guard
BEFORE UPDATE ON public.activities
FOR EACH ROW EXECUTE FUNCTION public.guard_completed_activity_details();

CREATE OR REPLACE FUNCTION public.open_activity_correction_window(
  p_activity_id uuid,
  p_reason text
) RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_actor uuid;
  v_activity record;
BEGIN
  v_actor := public.activity_current_actor_person_id();

  IF p_reason IS NULL OR btrim(p_reason) = '' THEN
    RAISE EXCEPTION 'A written reason is required to open a correction window.';
  END IF;

  SELECT id, status, correction_window_open, organizing_unit_id
    INTO v_activity
  FROM public.activities
  WHERE id = p_activity_id
  FOR UPDATE;

  IF v_activity.id IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
  IF v_activity.status = 'cancelled' THEN
    RAISE EXCEPTION 'A cancelled activity cannot be reopened for corrections.';
  END IF;
  IF v_activity.status <> 'completed' THEN
    RAISE EXCEPTION 'A correction window can only be opened for a completed activity.';
  END IF;
  IF v_activity.correction_window_open THEN
    RAISE EXCEPTION 'The correction window is already open.';
  END IF;
  IF NOT public.is_subang_national_executive_president()
     AND NOT public.has_permission('events.manage', v_activity.organizing_unit_id)
  THEN
    RAISE EXCEPTION 'You do not have authority to open this activity correction window.';
  END IF;

  UPDATE public.activities
  SET correction_window_open = true, updated_at = now()
  WHERE id = p_activity_id;

  INSERT INTO public.activity_record_audit(
    activity_id, event_type, actor_person_id, event_details
  ) VALUES (
    p_activity_id, 'activity.correction_window_opened', v_actor,
    jsonb_build_object('reason', btrim(p_reason))
  );

  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.close_activity_correction_window(
  p_activity_id uuid,
  p_reason text
) RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_actor uuid;
  v_activity record;
BEGIN
  v_actor := public.activity_current_actor_person_id();

  IF p_reason IS NULL OR btrim(p_reason) = '' THEN
    RAISE EXCEPTION 'A written reason is required to close a correction window.';
  END IF;

  SELECT id, status, correction_window_open, organizing_unit_id
    INTO v_activity
  FROM public.activities
  WHERE id = p_activity_id
  FOR UPDATE;

  IF v_activity.id IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
  IF v_activity.status = 'cancelled' THEN
    RAISE EXCEPTION 'A cancelled activity cannot have an open correction window.';
  END IF;
  IF v_activity.status <> 'completed' THEN
    RAISE EXCEPTION 'A correction window can only be closed for a completed activity.';
  END IF;
  IF NOT v_activity.correction_window_open THEN
    RAISE EXCEPTION 'The correction window is already closed.';
  END IF;
  IF NOT public.is_subang_national_executive_president()
     AND NOT public.has_permission('events.manage', v_activity.organizing_unit_id)
  THEN
    RAISE EXCEPTION 'You do not have authority to close this activity correction window.';
  END IF;

  UPDATE public.activities
  SET correction_window_open = false, updated_at = now()
  WHERE id = p_activity_id;

  INSERT INTO public.activity_record_audit(
    activity_id, event_type, actor_person_id, event_details
  ) VALUES (
    p_activity_id, 'activity.correction_window_closed', v_actor,
    jsonb_build_object('reason', btrim(p_reason))
  );

  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_activity_correction_window(
  p_activity_id uuid
) RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_actor uuid;
  v_unit uuid;
  v_open boolean;
BEGIN
  v_actor := public.activity_current_actor_person_id();

  SELECT organizing_unit_id, correction_window_open
    INTO v_unit, v_open
  FROM public.activities
  WHERE id = p_activity_id;

  IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
  IF NOT public.is_subang_national_executive_president()
     AND NOT (
       public.has_permission('events.view', v_unit)
       OR public.has_permission('events.manage', v_unit)
     )
  THEN
    RAISE EXCEPTION 'You do not have permission to view this activity.';
  END IF;

  RETURN v_open;
END;
$function$;

REVOKE ALL ON FUNCTION public.open_activity_correction_window(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.open_activity_correction_window(uuid, text)
  TO authenticated;

REVOKE ALL ON FUNCTION public.close_activity_correction_window(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.close_activity_correction_window(uuid, text)
  TO authenticated;

REVOKE ALL ON FUNCTION public.get_activity_correction_window(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_correction_window(uuid)
  TO authenticated;

COMMENT ON FUNCTION public.open_activity_correction_window(uuid, text) IS
  'Opens the correction window for a completed activity. National Executive President or an executive with events.manage in the activity chapter scope; reason and immutable audit event required.';

COMMENT ON FUNCTION public.close_activity_correction_window(uuid, text) IS
  'Closes the correction window for a completed activity. National Executive President or an executive with events.manage in the activity chapter scope; reason and immutable audit event required.';

COMMENT ON FUNCTION public.get_activity_correction_window(uuid) IS
  'Returns correction-window state to an authenticated user authorized to view or manage the activity.';

COMMIT;
