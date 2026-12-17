-- 0033_qr_activity_attendance.sql
-- Authenticated QR check-in for verified member participants and live sessions.
-- The existing public membership verifier remains separate and unchanged.

BEGIN;

-- QR is a distinct attendance source. Existing manual/imported records remain unchanged.
ALTER TABLE public.activity_attendance_records
    DROP CONSTRAINT IF EXISTS activity_attendance_records_attendance_source_check;

ALTER TABLE public.activity_attendance_records
    ADD CONSTRAINT activity_attendance_records_attendance_source_check
    CHECK (attendance_source IN ('manual', 'imported', 'qr'));

COMMENT ON COLUMN public.activity_attendance_records.attendance_source IS
    'How attendance was recorded: manual, imported historical record, or authenticated member QR check-in.';

CREATE OR REPLACE FUNCTION public.record_activity_attendance_by_member_qr(
    p_session_id uuid,
    p_member_token text
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor uuid;
    v_token uuid;
    v_ctx record;
    v_checked_at timestamptz := now();
    v_attendance_id uuid;
BEGIN
    v_actor := public.activity_current_actor_person_id();

    IF p_member_token IS NULL
       OR p_member_token !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    THEN
        RAISE EXCEPTION 'This QR code is not a valid Subang membership credential.';
    END IF;

    v_token := p_member_token::uuid;

    SELECT
        s.id AS session_id,
        s.activity_id,
        s.starts_at,
        s.ends_at,
        a.status AS activity_status,
        a.is_historical,
        a.organizing_unit_id,
        ap.id AS participant_id,
        ap.participation_status,
        m.id AS membership_id,
        m.membership_number,
        m.status AS membership_status,
        pe.is_active AS person_is_active,
        COALESCE(NULLIF(pe.preferred_name, ''), pe.full_name) AS member_name,
        ou.name AS chapter_name,
        c.token AS matched_token
    INTO v_ctx
    FROM public.activity_attendance_sessions s
    JOIN public.activities a
      ON a.id = s.activity_id
    JOIN public.activity_participants ap
      ON ap.activity_id = s.activity_id
     AND ap.participant_type = 'member'
    JOIN public.memberships m
      ON m.id = ap.membership_id
     AND m.person_id = ap.person_id
    JOIN public.people pe
      ON pe.id = m.person_id
    JOIN public.organizational_units ou
      ON ou.id = m.chapter_unit_id
    JOIN public.member_qr_credentials c
      ON c.membership_id = m.id
     AND c.token = v_token
    WHERE s.id = p_session_id
    FOR UPDATE OF s, a, ap, m, c;

    IF v_ctx.session_id IS NULL THEN
        RAISE EXCEPTION 'This QR code does not match a member registered for this activity.';
    END IF;

    IF NOT public.is_subang_national_executive_president()
       AND NOT public.has_permission('attendance.manage', v_ctx.organizing_unit_id)
    THEN
        RAISE EXCEPTION 'You do not have permission to record attendance for this activity.';
    END IF;

    IF v_ctx.activity_status NOT IN ('published', 'ongoing')
       OR v_ctx.is_historical
    THEN
        RAISE EXCEPTION 'QR attendance is available only for current, non-historical activities that are published or ongoing.';
    END IF;

    IF v_ctx.participation_status <> 'verified' THEN
        RAISE EXCEPTION 'This member is not yet a verified participant in this activity.';
    END IF;

    IF v_ctx.membership_status <> 'active'
       OR v_ctx.person_is_active IS DISTINCT FROM true
    THEN
        RAISE EXCEPTION 'This membership is not currently active.';
    END IF;

    IF v_checked_at < v_ctx.starts_at OR v_checked_at > v_ctx.ends_at THEN
        RAISE EXCEPTION 'This attendance session is not currently open for check-in.';
    END IF;

    BEGIN
        INSERT INTO public.activity_attendance_records (
            activity_id,
            session_id,
            participant_id,
            attendance_status,
            attendance_source,
            checked_in_at,
            recorded_by_person_id
        )
        VALUES (
            v_ctx.activity_id,
            v_ctx.session_id,
            v_ctx.participant_id,
            'present',
            'qr',
            v_checked_at,
            v_actor
        )
        RETURNING id INTO v_attendance_id;

        INSERT INTO public.activity_record_audit (
            activity_id,
            participant_id,
            attendance_session_id,
            attendance_record_id,
            event_type,
            actor_person_id,
            event_details
        )
        VALUES (
            v_ctx.activity_id,
            v_ctx.participant_id,
            v_ctx.session_id,
            v_attendance_id,
            'attendance.recorded',
            v_actor,
            jsonb_build_object(
                'attendance_status', 'present',
                'attendance_source', 'qr',
                'checked_in_at', v_checked_at,
                'membership_number', v_ctx.membership_number,
                'check_in_method', 'member_digital_id_qr'
            )
        );
    EXCEPTION
        WHEN unique_violation THEN
            RAISE EXCEPTION 'Attendance has already been recorded for this member in this session.';
    END;

    RETURN jsonb_build_object(
        'success', true,
        'attendance_id', v_attendance_id,
        'attendance_status', 'present',
        'attendance_source', 'qr',
        'checked_in_at', v_checked_at,
        'member_name', v_ctx.member_name,
        'membership_number', v_ctx.membership_number,
        'chapter_name', v_ctx.chapter_name
    );
END;
$function$;

-- Preserve QR as the source when an authorized officer later corrects a QR record.
CREATE OR REPLACE FUNCTION public.correct_activity_attendance(
 p_attendance_id uuid,p_attendance_status text,p_attendance_source text,
 p_checked_in_at timestamptz,p_notes text,p_correction_reason text
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_row record; v_checked timestamptz;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_correction_reason IS NULL OR btrim(p_correction_reason)=''
 THEN RAISE EXCEPTION 'A correction reason is required.'; END IF;
 IF p_attendance_status IS NULL OR p_attendance_status NOT IN('present','absent','excused')
 THEN RAISE EXCEPTION 'Unsupported attendance status.'; END IF;
 IF p_attendance_source IS NULL OR p_attendance_source NOT IN('manual','imported','qr')
 THEN RAISE EXCEPTION 'Unsupported attendance source.'; END IF;

 SELECT ar.*,s.starts_at,s.ends_at,a.organizing_unit_id,a.is_historical,a.status AS activity_status,
        ap.participation_status
 INTO v_row
 FROM public.activity_attendance_records ar
 JOIN public.activity_attendance_sessions s ON s.id=ar.session_id
 JOIN public.activities a ON a.id=ar.activity_id
 JOIN public.activity_participants ap ON ap.id=ar.participant_id
 WHERE ar.id=p_attendance_id
 FOR UPDATE OF ar,s,a,ap;

 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Attendance record not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('attendance.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to correct attendance.'; END IF;
 IF v_row.activity_status='cancelled' THEN RAISE EXCEPTION 'Attendance for a cancelled activity cannot be corrected.'; END IF;
 IF v_row.participation_status<>'verified' THEN RAISE EXCEPTION 'The participant must remain verified.'; END IF;
 IF p_attendance_source IS DISTINCT FROM v_row.attendance_source
 THEN RAISE EXCEPTION 'The original attendance source cannot be changed during a correction.'; END IF;
 IF p_attendance_source='imported' AND NOT v_row.is_historical
 THEN RAISE EXCEPTION 'Imported attendance is reserved for historical activities.'; END IF;

 IF p_attendance_status='present' THEN
   IF p_checked_in_at IS NULL THEN
     RAISE EXCEPTION 'A present attendance correction requires an explicit check-in timestamp.';
   END IF;
   v_checked:=p_checked_in_at;
   IF v_checked<v_row.starts_at OR v_checked>v_row.ends_at
   THEN RAISE EXCEPTION 'The check-in timestamp must fall within the attendance session.'; END IF;
 ELSE
   IF p_checked_in_at IS NOT NULL THEN RAISE EXCEPTION 'Absent or excused records cannot have a check-in timestamp.'; END IF;
   v_checked:=NULL;
 END IF;

 INSERT INTO public.activity_record_audit(
   activity_id,participant_id,attendance_session_id,attendance_record_id,
   event_type,actor_person_id,event_details
 ) VALUES (
   v_row.activity_id,v_row.participant_id,v_row.session_id,v_row.id,
   'attendance.corrected',v_actor,
   jsonb_build_object(
     'reason',btrim(p_correction_reason),
     'before',jsonb_build_object(
       'attendance_status',v_row.attendance_status,'attendance_source',v_row.attendance_source,
       'checked_in_at',v_row.checked_in_at,'notes',v_row.notes),
     'after',jsonb_build_object(
       'attendance_status',p_attendance_status,'attendance_source',p_attendance_source,
       'checked_in_at',v_checked,'notes',NULLIF(btrim(p_notes),''))
   )
 );
 UPDATE public.activity_attendance_records
 SET attendance_status=p_attendance_status,attendance_source=p_attendance_source,
     checked_in_at=v_checked,notes=NULLIF(btrim(p_notes),''),updated_at=now()
 WHERE id=p_attendance_id;
 RETURN TRUE;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_activity_attendance_by_member_qr(uuid, text)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_activity_attendance_by_member_qr(uuid, text)
    TO authenticated;

COMMENT ON FUNCTION public.record_activity_attendance_by_member_qr(uuid, text) IS
    'Records one live QR attendance check-in for an active member with a current QR credential and verified participant record. Requires an authorized attendance manager, an open session window, and writes an immutable activity audit event.';

COMMIT;
