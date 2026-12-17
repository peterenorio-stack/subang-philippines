-- 0026_activity_participation_foundation.sql
-- Foundation for the organization-wide activity and permanent participation registry.
-- Includes members and non-member volunteers without inventing memberships.
-- Preserves the existing internship service-hour workflow.
-- Reviewed revision; do not apply to Supabase until separately approved.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Official activity registry
-- ---------------------------------------------------------------------------

CREATE TABLE public.activities (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL CHECK (btrim(title) <> ''),
    description text,
    activity_type text,
    starts_on date NOT NULL,
    ends_on date NOT NULL,
    venue text,
    organizing_unit_id uuid NOT NULL
        REFERENCES public.organizational_units(id) ON DELETE RESTRICT,
    responsible_person_id uuid
        REFERENCES public.people(id) ON DELETE RESTRICT,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'ongoing', 'completed', 'cancelled')),
    is_historical boolean NOT NULL DEFAULT false,
    created_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT activities_date_range_check CHECK (ends_on >= starts_on)
);

CREATE INDEX activities_organizing_unit_dates_idx
    ON public.activities (organizing_unit_id, starts_on DESC, ends_on DESC);

CREATE INDEX activities_status_dates_idx
    ON public.activities (status, starts_on DESC);

ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.activities FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.activities IS
    'Official Subang activity registry, including current and historically encoded activities. Client access is through authorized SECURITY DEFINER functions.';
COMMENT ON COLUMN public.activities.is_historical IS
    'True when an activity is being encoded from a past event rather than managed prospectively.';

-- The participant's membership/person pair is enforced by a composite foreign key.
-- The membership UUID is already a primary key; this additional unique index
-- provides the exact referenced column pair required by PostgreSQL.
CREATE UNIQUE INDEX IF NOT EXISTS memberships_id_person_id_activity_fk_idx
    ON public.memberships (id, person_id);

CREATE UNIQUE INDEX IF NOT EXISTS membership_applications_id_person_id_activity_fk_idx
    ON public.membership_applications (id, person_id);

-- ---------------------------------------------------------------------------
-- 2. Participant registry
--    Members link to the exact membership/person pair. Non-members have no
--    membership or person link and do not receive fabricated member numbers.
-- ---------------------------------------------------------------------------

CREATE TABLE public.activity_participants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id uuid NOT NULL
        REFERENCES public.activities(id) ON DELETE RESTRICT,
    participant_type text NOT NULL
        CHECK (participant_type IN ('member', 'applicant', 'non_member')),
    membership_id uuid,
    application_id uuid,
    person_id uuid,
    non_member_full_name text,
    non_member_contact text,
    participation_role text,
    participation_status text NOT NULL DEFAULT 'pending'
        CHECK (participation_status IN ('pending', 'verified', 'rejected')),
    added_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    verified_by_person_id uuid
        REFERENCES public.people(id) ON DELETE RESTRICT,
    verified_at timestamptz,
    rejection_reason text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT activity_participants_identity_check CHECK (
        (
            participant_type = 'member'
            AND membership_id IS NOT NULL
            AND application_id IS NULL
            AND person_id IS NOT NULL
            AND non_member_full_name IS NULL
            AND non_member_contact IS NULL
        )
        OR
        (
            participant_type = 'applicant'
            AND membership_id IS NULL
            AND application_id IS NOT NULL
            AND person_id IS NOT NULL
            AND non_member_full_name IS NULL
            AND non_member_contact IS NULL
        )
        OR
        (
            participant_type = 'non_member'
            AND membership_id IS NULL
            AND application_id IS NULL
            AND person_id IS NULL
            AND non_member_full_name IS NOT NULL
            AND btrim(non_member_full_name) <> ''
        )
    ),
    CONSTRAINT activity_participants_verification_check CHECK (
        (
            participation_status = 'pending'
            AND verified_by_person_id IS NULL
            AND verified_at IS NULL
            AND rejection_reason IS NULL
        )
        OR
        (
            participation_status = 'verified'
            AND verified_by_person_id IS NOT NULL
            AND verified_at IS NOT NULL
            AND rejection_reason IS NULL
        )
        OR
        (
            participation_status = 'rejected'
            AND verified_by_person_id IS NULL
            AND verified_at IS NULL
            AND rejection_reason IS NOT NULL
            AND btrim(rejection_reason) <> ''
        )
    ),
    CONSTRAINT activity_participants_id_activity_unique UNIQUE (id, activity_id),
    CONSTRAINT activity_participants_membership_person_fk
        FOREIGN KEY (membership_id, person_id)
        REFERENCES public.memberships(id, person_id)
        ON DELETE RESTRICT,
    CONSTRAINT activity_participants_application_person_fk
        FOREIGN KEY (application_id, person_id)
        REFERENCES public.membership_applications(id, person_id)
        ON DELETE RESTRICT
);

CREATE UNIQUE INDEX activity_participants_one_member_per_activity_idx
    ON public.activity_participants (activity_id, membership_id)
    WHERE participant_type = 'member';

CREATE UNIQUE INDEX activity_participants_one_applicant_per_activity_idx
    ON public.activity_participants (activity_id, application_id)
    WHERE participant_type = 'applicant';

CREATE INDEX activity_participants_activity_status_idx
    ON public.activity_participants (activity_id, participation_status);

CREATE INDEX activity_participants_person_idx
    ON public.activity_participants (person_id)
    WHERE person_id IS NOT NULL;

ALTER TABLE public.activity_participants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.activity_participants FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.activity_participants IS
    'Permanent activity participation records for members, membership applicants, and non-member volunteers. Applicant records retain their application/person link and do not imply active membership; non-member records are not memberships or accounts.';
COMMENT ON COLUMN public.activity_participants.application_id IS
    'Links an applicant participant to the exact membership application/person pair for internship and historical participation traceability.';
COMMENT ON COLUMN public.activity_participants.non_member_contact IS
    'Optional contact detail supplied for a non-member volunteer only; collect only when operationally necessary.';

-- ---------------------------------------------------------------------------
-- 3. Attendance sessions and session attendance
--    Composite foreign keys ensure a participant cannot be marked against a
--    session belonging to a different activity. QR check-in is deliberately
--    excluded until a dedicated function validates the member token and
--    session before writing an attendance record.
-- ---------------------------------------------------------------------------

CREATE TABLE public.activity_attendance_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id uuid NOT NULL
        REFERENCES public.activities(id) ON DELETE RESTRICT,
    session_name text NOT NULL CHECK (btrim(session_name) <> ''),
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    created_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT activity_attendance_sessions_time_check CHECK (ends_at > starts_at),
    CONSTRAINT activity_attendance_sessions_id_activity_unique UNIQUE (id, activity_id)
);

CREATE INDEX activity_attendance_sessions_activity_start_idx
    ON public.activity_attendance_sessions (activity_id, starts_at);

ALTER TABLE public.activity_attendance_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.activity_attendance_sessions FROM PUBLIC, anon, authenticated;

CREATE TABLE public.activity_attendance_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id uuid NOT NULL,
    session_id uuid NOT NULL,
    participant_id uuid NOT NULL,
    attendance_status text NOT NULL
        CHECK (attendance_status IN ('present', 'absent', 'excused')),
    attendance_source text NOT NULL DEFAULT 'manual'
        CHECK (attendance_source IN ('manual', 'imported')),
    checked_in_at timestamptz,
    recorded_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT activity_attendance_records_session_activity_fk
        FOREIGN KEY (session_id, activity_id)
        REFERENCES public.activity_attendance_sessions(id, activity_id)
        ON DELETE RESTRICT,
    CONSTRAINT activity_attendance_records_participant_activity_fk
        FOREIGN KEY (participant_id, activity_id)
        REFERENCES public.activity_participants(id, activity_id)
        ON DELETE RESTRICT,
    CONSTRAINT activity_attendance_records_checkin_time_check CHECK (
        (attendance_status = 'present' AND checked_in_at IS NOT NULL)
        OR
        (attendance_status IN ('absent', 'excused') AND checked_in_at IS NULL)
    ),
    CONSTRAINT activity_attendance_records_one_per_session
        UNIQUE (session_id, participant_id),
    CONSTRAINT activity_attendance_records_id_activity_unique
        UNIQUE (id, activity_id)
);

CREATE INDEX activity_attendance_records_activity_status_idx
    ON public.activity_attendance_records (activity_id, attendance_status);

CREATE INDEX activity_attendance_records_participant_idx
    ON public.activity_attendance_records (participant_id, session_id);

ALTER TABLE public.activity_attendance_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.activity_attendance_records FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.activity_attendance_records IS
    'Session-level attendance. The unique session/participant constraint prevents duplicate attendance entries for the same session.';

-- ---------------------------------------------------------------------------
-- 4. Append-only activity audit history
-- ---------------------------------------------------------------------------

CREATE TABLE public.activity_record_audit (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id uuid NOT NULL
        REFERENCES public.activities(id) ON DELETE RESTRICT,
    participant_id uuid,
    attendance_session_id uuid,
    attendance_record_id uuid,
    event_type text NOT NULL CHECK (btrim(event_type) <> ''),
    actor_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    event_details jsonb NOT NULL DEFAULT '{}'::jsonb,
    occurred_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT activity_audit_participant_activity_fk
        FOREIGN KEY (participant_id, activity_id)
        REFERENCES public.activity_participants(id, activity_id)
        ON DELETE RESTRICT,
    CONSTRAINT activity_audit_session_activity_fk
        FOREIGN KEY (attendance_session_id, activity_id)
        REFERENCES public.activity_attendance_sessions(id, activity_id)
        ON DELETE RESTRICT,
    CONSTRAINT activity_audit_attendance_activity_fk
        FOREIGN KEY (attendance_record_id, activity_id)
        REFERENCES public.activity_attendance_records(id, activity_id)
        ON DELETE RESTRICT,
    CONSTRAINT activity_record_audit_target_check CHECK (
        participant_id IS NOT NULL
        OR attendance_session_id IS NOT NULL
        OR attendance_record_id IS NOT NULL
        OR event_type LIKE 'activity_%'
    )
);

CREATE INDEX activity_record_audit_activity_time_idx
    ON public.activity_record_audit (activity_id, occurred_at DESC);

CREATE INDEX activity_record_audit_actor_time_idx
    ON public.activity_record_audit (actor_person_id, occurred_at DESC);

ALTER TABLE public.activity_record_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.activity_record_audit FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.prevent_activity_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
    RAISE EXCEPTION 'Activity audit history is append-only; updates and deletions are not permitted.';
END;
$function$;

REVOKE ALL ON FUNCTION public.prevent_activity_audit_mutation()
    FROM PUBLIC, anon, authenticated;

CREATE TRIGGER activity_record_audit_immutable
BEFORE UPDATE OR DELETE ON public.activity_record_audit
FOR EACH ROW
EXECUTE FUNCTION public.prevent_activity_audit_mutation();

COMMENT ON TABLE public.activity_record_audit IS
    'Append-only audit history for activity, participation, and attendance changes. Corrections must be recorded as new events.';

-- ---------------------------------------------------------------------------
-- 5. Optional link from existing internship service-hour entries to an
--    activity. Existing application/person requirements and records remain
--    unchanged; no legacy record is automatically associated with an activity.
-- ---------------------------------------------------------------------------

ALTER TABLE public.service_hour_records
    ADD COLUMN activity_id uuid
        REFERENCES public.activities(id) ON DELETE RESTRICT;

CREATE INDEX service_hour_records_activity_idx
    ON public.service_hour_records (activity_id)
    WHERE activity_id IS NOT NULL;

COMMENT ON COLUMN public.service_hour_records.activity_id IS
    'Optional link to an official activity. NULL for existing or internship service-hour records that have not been explicitly associated with an activity.';


-- 6. Permission-checked RPC layer. Direct table access remains revoked.

CREATE OR REPLACE FUNCTION public.activity_current_actor_person_id()
RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_person_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication is required.'; END IF;
  SELECT up.person_id INTO v_person_id
  FROM public.user_profiles up JOIN public.people pe ON pe.id=up.person_id
  WHERE up.auth_user_id=auth.uid() AND pe.is_active=TRUE;
  IF v_person_id IS NULL THEN RAISE EXCEPTION 'An active person profile linked to this account is required.'; END IF;
  RETURN v_person_id;
END;
$function$;
REVOKE ALL ON FUNCTION public.activity_current_actor_person_id() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_activity(
 p_title text, p_starts_on date, p_ends_on date, p_organizing_unit_id uuid,
 p_description text DEFAULT NULL, p_activity_type text DEFAULT NULL,
 p_venue text DEFAULT NULL, p_responsible_person_id uuid DEFAULT NULL,
 p_is_historical boolean DEFAULT FALSE
) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_id uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_title IS NULL OR btrim(p_title)='' OR p_starts_on IS NULL OR p_ends_on IS NULL
    OR p_ends_on<p_starts_on OR p_organizing_unit_id IS NULL THEN
   RAISE EXCEPTION 'A title, valid date range, and organizing unit are required.';
 END IF;
 IF COALESCE(p_is_historical,FALSE)
    AND p_ends_on>(now() AT TIME ZONE 'Asia/Manila')::date
 THEN RAISE EXCEPTION 'A historical activity cannot have an end date in the future.'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.organizational_units WHERE id=p_organizing_unit_id AND is_active)
 THEN RAISE EXCEPTION 'The organizing unit does not exist or is inactive.'; END IF;
 IF p_responsible_person_id IS NOT NULL AND NOT EXISTS(
   SELECT 1 FROM public.people WHERE id=p_responsible_person_id AND is_active)
 THEN RAISE EXCEPTION 'The responsible person does not exist or is inactive.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('events.manage',p_organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to create activities for this unit.'; END IF;
 INSERT INTO public.activities(title,description,activity_type,starts_on,ends_on,venue,
   organizing_unit_id,responsible_person_id,status,is_historical,created_by_person_id)
 VALUES(btrim(p_title),NULLIF(btrim(p_description),''),NULLIF(btrim(p_activity_type),''),
   p_starts_on,p_ends_on,NULLIF(btrim(p_venue),''),p_organizing_unit_id,
   p_responsible_person_id,'draft',COALESCE(p_is_historical,FALSE),v_actor)
 RETURNING id INTO v_id;
 INSERT INTO public.activity_record_audit(activity_id,event_type,actor_person_id,event_details)
 VALUES(v_id,'activity.created',v_actor,jsonb_build_object(
   'title',btrim(p_title),
   'description',NULLIF(btrim(p_description),''),
   'activity_type',NULLIF(btrim(p_activity_type),''),
   'starts_on',p_starts_on,
   'ends_on',p_ends_on,
   'venue',NULLIF(btrim(p_venue),''),
   'organizing_unit_id',p_organizing_unit_id,
   'responsible_person_id',p_responsible_person_id,
   'is_historical',COALESCE(p_is_historical,FALSE)));
 RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_activities(
 p_organizing_unit_id uuid DEFAULT NULL, p_status text DEFAULT NULL
) RETURNS TABLE(
 id uuid,title text,activity_type text,starts_on date,ends_on date,venue text,
 organizing_unit_id uuid,organizing_unit_name text,responsible_person_id uuid,
 status text,is_historical boolean,created_at timestamptz,updated_at timestamptz
) LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_president boolean;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 v_president:=public.is_subang_national_executive_president();
 IF p_status IS NOT NULL AND p_status NOT IN('draft','published','ongoing','completed','cancelled')
 THEN RAISE EXCEPTION 'Unsupported activity status filter.'; END IF;
 RETURN QUERY SELECT a.id,a.title,a.activity_type,a.starts_on,a.ends_on,a.venue,
   a.organizing_unit_id,ou.name,a.responsible_person_id,a.status,a.is_historical,a.created_at,a.updated_at
 FROM public.activities a JOIN public.organizational_units ou ON ou.id=a.organizing_unit_id
 WHERE (p_organizing_unit_id IS NULL OR a.organizing_unit_id=p_organizing_unit_id)
   AND (p_status IS NULL OR a.status=p_status)
   AND (v_president OR public.has_permission('events.view',a.organizing_unit_id)
        OR public.has_permission('events.manage',a.organizing_unit_id))
 ORDER BY a.starts_on DESC,a.created_at DESC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.add_activity_member_participant(
 p_activity_id uuid,p_membership_id uuid,p_participation_role text DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_unit uuid; v_person uuid; v_id uuid; v_status text; v_historical boolean;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 SELECT organizing_unit_id,status,is_historical INTO v_unit,v_status,v_historical
 FROM public.activities WHERE id=p_activity_id FOR UPDATE;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF v_status='cancelled' OR (v_status='completed' AND NOT v_historical)
 THEN RAISE EXCEPTION 'Participants may only be added to active activities or completed historical activities.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('events.manage',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to manage this activity.'; END IF;
 SELECT m.person_id INTO v_person FROM public.memberships m
 JOIN public.people pe ON pe.id=m.person_id
 WHERE m.id=p_membership_id
   AND (v_historical OR (m.status='active' AND pe.is_active));
 IF v_person IS NULL THEN RAISE EXCEPTION 'An active membership linked to an active person is required.'; END IF;
 INSERT INTO public.activity_participants(activity_id,participant_type,membership_id,person_id,
   participation_role,added_by_person_id)
 VALUES(p_activity_id,'member',p_membership_id,v_person,NULLIF(btrim(p_participation_role),''),v_actor)
 RETURNING id INTO v_id;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(p_activity_id,v_id,'participant.added',v_actor,jsonb_build_object(
   'participant_type','member','membership_id',p_membership_id));
 RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.add_activity_applicant_participant(
 p_activity_id uuid,p_application_id uuid,p_participation_role text DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_unit uuid; v_id uuid; v_status text; v_historical boolean;
        v_application_unit uuid; v_person uuid; v_application_status text;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 SELECT organizing_unit_id,status,is_historical INTO v_unit,v_status,v_historical
 FROM public.activities WHERE id=p_activity_id FOR UPDATE;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF v_status='cancelled' OR (v_status='completed' AND NOT v_historical)
 THEN RAISE EXCEPTION 'Participants may only be added to active activities or completed historical activities.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('events.manage',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to manage this activity.'; END IF;

 SELECT ma.chapter_unit_id,ma.person_id,ma.status
 INTO v_application_unit,v_person,v_application_status
 FROM public.membership_applications ma
 WHERE ma.id=p_application_id;
 IF v_person IS NULL THEN RAISE EXCEPTION 'Membership application not found.'; END IF;
 IF v_application_unit<>v_unit
 THEN RAISE EXCEPTION 'The applicant and activity must belong to the same chapter.'; END IF;
 IF (v_application_status IS NULL OR v_application_status NOT IN (
      'submitted','under_review','internship','membership_interview',
      'examination','chapter_endorsement','hr_validation','for_final_approval'
    )) AND NOT v_historical
 THEN RAISE EXCEPTION 'Prospective applicant participation is limited to applications in an active pre-approval stage.'; END IF;

 INSERT INTO public.activity_participants(activity_id,participant_type,application_id,person_id,
   participation_role,added_by_person_id)
 VALUES(p_activity_id,'applicant',p_application_id,v_person,
   NULLIF(btrim(p_participation_role),''),v_actor)
 RETURNING id INTO v_id;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(p_activity_id,v_id,'participant.added',v_actor,
   jsonb_build_object('participant_type','applicant','application_id',p_application_id));
 RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.add_activity_non_member_participant(
 p_activity_id uuid,p_full_name text,p_contact text DEFAULT NULL,p_participation_role text DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_unit uuid; v_id uuid; v_status text; v_historical boolean;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_full_name IS NULL OR btrim(p_full_name)='' THEN RAISE EXCEPTION 'Participant name is required.'; END IF;
 SELECT organizing_unit_id,status,is_historical INTO v_unit,v_status,v_historical
 FROM public.activities WHERE id=p_activity_id FOR UPDATE;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF v_status='cancelled' OR (v_status='completed' AND NOT v_historical)
 THEN RAISE EXCEPTION 'Participants may only be added to active activities or completed historical activities.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('events.manage',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to manage this activity.'; END IF;
 INSERT INTO public.activity_participants(activity_id,participant_type,non_member_full_name,
   non_member_contact,participation_role,added_by_person_id)
 VALUES(p_activity_id,'non_member',btrim(p_full_name),NULLIF(btrim(p_contact),''),
   NULLIF(btrim(p_participation_role),''),v_actor) RETURNING id INTO v_id;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(p_activity_id,v_id,'participant.added',v_actor,jsonb_build_object('participant_type','non_member'));
 RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.verify_activity_participant(
 p_participant_id uuid,p_decision text,p_rejection_reason text DEFAULT NULL
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_row record;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_decision IS NULL OR p_decision NOT IN('verified','rejected') THEN RAISE EXCEPTION 'Decision must be verified or rejected.'; END IF;
 IF p_decision='rejected' AND (p_rejection_reason IS NULL OR btrim(p_rejection_reason)='')
 THEN RAISE EXCEPTION 'A rejection reason is required.'; END IF;
 SELECT ap.*,a.organizing_unit_id,a.status AS activity_status INTO v_row
 FROM public.activity_participants ap JOIN public.activities a ON a.id=ap.activity_id
 WHERE ap.id=p_participant_id FOR UPDATE OF ap,a;
 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Participant record not found.'; END IF;
 IF v_row.activity_status='cancelled' THEN RAISE EXCEPTION 'Participants in a cancelled activity cannot be verified.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('events.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to verify participants.'; END IF;
 IF v_row.participation_status<>'pending' THEN RAISE EXCEPTION 'Only pending records can be decided.'; END IF;
 IF v_row.added_by_person_id=v_actor OR
   (v_row.participant_type IN ('member','applicant') AND v_row.person_id=v_actor)
 THEN RAISE EXCEPTION 'You cannot verify a record you submitted or one belonging to you.'; END IF;
 IF p_decision='verified' THEN
   UPDATE public.activity_participants SET participation_status='verified',
     verified_by_person_id=v_actor,verified_at=now(),rejection_reason=NULL,updated_at=now()
   WHERE id=p_participant_id;
 ELSE
   UPDATE public.activity_participants SET participation_status='rejected',
     verified_by_person_id=NULL,verified_at=NULL,rejection_reason=btrim(p_rejection_reason),updated_at=now()
   WHERE id=p_participant_id;
 END IF;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(v_row.activity_id,p_participant_id,'participant.'||p_decision,v_actor,
   jsonb_build_object('reason',CASE WHEN p_decision='rejected' THEN btrim(p_rejection_reason) ELSE NULL END));
 RETURN TRUE;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_activity_attendance_session(
 p_activity_id uuid,p_session_name text,p_starts_at timestamptz,p_ends_at timestamptz
) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_activity record; v_id uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_session_name IS NULL OR btrim(p_session_name)='' OR p_starts_at IS NULL
   OR p_ends_at IS NULL OR p_ends_at<=p_starts_at
 THEN RAISE EXCEPTION 'A session name and valid time range are required.'; END IF;
 SELECT organizing_unit_id,starts_on,ends_on,status,is_historical INTO v_activity
 FROM public.activities WHERE id=p_activity_id FOR UPDATE;
 IF v_activity.organizing_unit_id IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF v_activity.status='cancelled' OR (v_activity.status='completed' AND NOT v_activity.is_historical)
 THEN RAISE EXCEPTION 'Attendance sessions may only be added to active activities or completed historical activities.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('attendance.manage',v_activity.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to create attendance sessions.'; END IF;
 IF (p_starts_at AT TIME ZONE 'Asia/Manila')::date<v_activity.starts_on
   OR (p_ends_at AT TIME ZONE 'Asia/Manila')::date>v_activity.ends_on
 THEN RAISE EXCEPTION 'Session must fall within the activity dates in Philippine time.'; END IF;
 INSERT INTO public.activity_attendance_sessions(activity_id,session_name,starts_at,ends_at,created_by_person_id)
 VALUES(p_activity_id,btrim(p_session_name),p_starts_at,p_ends_at,v_actor) RETURNING id INTO v_id;
 INSERT INTO public.activity_record_audit(activity_id,attendance_session_id,event_type,actor_person_id,event_details)
 VALUES(p_activity_id,v_id,'attendance_session.created',v_actor,
   jsonb_build_object('session_name',btrim(p_session_name),'starts_at',p_starts_at,'ends_at',p_ends_at));
 RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.record_activity_attendance(
 p_session_id uuid,p_participant_id uuid,p_attendance_status text,
 p_attendance_source text DEFAULT 'manual',p_checked_in_at timestamptz DEFAULT NULL,p_notes text DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_ctx record; v_checked timestamptz; v_id uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_attendance_status IS NULL OR p_attendance_status NOT IN('present','absent','excused') THEN RAISE EXCEPTION 'Unsupported attendance status.'; END IF;
 IF p_attendance_source IS NULL OR p_attendance_source NOT IN('manual','imported') THEN RAISE EXCEPTION 'Unsupported attendance source.'; END IF;
 SELECT s.id session_id,s.activity_id,s.starts_at,s.ends_at,a.organizing_unit_id,a.is_historical,a.status activity_status,
   ap.id participant_id,ap.participation_status INTO v_ctx
 FROM public.activity_attendance_sessions s JOIN public.activities a ON a.id=s.activity_id
 JOIN public.activity_participants ap ON ap.id=p_participant_id AND ap.activity_id=s.activity_id
 WHERE s.id=p_session_id FOR UPDATE OF s,a,ap;
 IF v_ctx.session_id IS NULL THEN RAISE EXCEPTION 'Session and participant must belong to the same activity.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('attendance.manage',v_ctx.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to record attendance.'; END IF;
 IF v_ctx.activity_status NOT IN('published','ongoing','completed') THEN RAISE EXCEPTION 'Attendance cannot be recorded for a draft or cancelled activity.'; END IF;
 IF v_ctx.participation_status<>'verified' THEN RAISE EXCEPTION 'Only verified participants can have attendance recorded.'; END IF;
 IF p_attendance_source='imported' AND NOT v_ctx.is_historical
 THEN RAISE EXCEPTION 'Imported attendance is reserved for historical activities.'; END IF;
 IF p_attendance_status='present' THEN
   v_checked:=COALESCE(p_checked_in_at,now());
   IF v_checked<v_ctx.starts_at OR v_checked>v_ctx.ends_at
   THEN RAISE EXCEPTION 'The check-in timestamp must fall within the attendance session.'; END IF;
   IF p_attendance_source='imported' AND p_checked_in_at IS NULL
   THEN RAISE EXCEPTION 'Imported present records require the original check-in timestamp.'; END IF;
 ELSE
   IF p_checked_in_at IS NOT NULL THEN RAISE EXCEPTION 'Absent or excused records cannot have a check-in timestamp.'; END IF;
   v_checked:=NULL;
 END IF;
 INSERT INTO public.activity_attendance_records(activity_id,session_id,participant_id,attendance_status,
   attendance_source,checked_in_at,recorded_by_person_id,notes)
 VALUES(v_ctx.activity_id,p_session_id,p_participant_id,p_attendance_status,p_attendance_source,
   v_checked,v_actor,NULLIF(btrim(p_notes),'')) RETURNING id INTO v_id;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,attendance_session_id,
   attendance_record_id,event_type,actor_person_id,event_details)
 VALUES(v_ctx.activity_id,p_participant_id,p_session_id,v_id,'attendance.recorded',v_actor,
   jsonb_build_object('attendance_status',p_attendance_status,'attendance_source',p_attendance_source,
   'checked_in_at',v_checked));
 RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_activity_audit(p_activity_id uuid,p_limit integer DEFAULT 100)
RETURNS TABLE(id uuid,event_type text,actor_person_id uuid,actor_name text,event_details jsonb,occurred_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE v_actor uuid; v_unit uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_limit IS NULL OR p_limit<1 OR p_limit>500 THEN RAISE EXCEPTION 'Limit must be between 1 and 500.'; END IF;
 SELECT organizing_unit_id INTO v_unit FROM public.activities WHERE public.activities.id=p_activity_id;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('audit_logs.view',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to view this audit history.'; END IF;
 RETURN QUERY SELECT ar.id,ar.event_type,ar.actor_person_id,pe.full_name,ar.event_details,ar.occurred_at
 FROM public.activity_record_audit ar JOIN public.people pe ON pe.id=ar.actor_person_id
 WHERE ar.activity_id=p_activity_id ORDER BY ar.occurred_at DESC,ar.id DESC LIMIT p_limit;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_activity(text,date,date,uuid,text,text,text,uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.create_activity(text,date,date,uuid,text,text,text,uuid,boolean) TO authenticated;
REVOKE ALL ON FUNCTION public.get_activities(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_activities(uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.add_activity_member_participant(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.add_activity_member_participant(uuid,uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.add_activity_applicant_participant(uuid,uuid,text) FROM PUBLIC,anon,authenticated;

GRANT EXECUTE ON FUNCTION public.add_activity_applicant_participant(uuid,uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.add_activity_non_member_participant(uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.add_activity_non_member_participant(uuid,text,text,text) TO authenticated;
REVOKE ALL ON FUNCTION public.verify_activity_participant(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.verify_activity_participant(uuid,text,text) TO authenticated;
REVOKE ALL ON FUNCTION public.create_activity_attendance_session(uuid,text,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.create_activity_attendance_session(uuid,text,timestamptz,timestamptz) TO authenticated;
REVOKE ALL ON FUNCTION public.record_activity_attendance(uuid,uuid,text,text,timestamptz,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_activity_attendance(uuid,uuid,text,text,timestamptz,text) TO authenticated;
REVOKE ALL ON FUNCTION public.get_activity_audit(uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_audit(uuid,integer) TO authenticated;

COMMENT ON FUNCTION public.record_activity_attendance(uuid,uuid,text,text,timestamptz,text) IS
 'Records one attendance entry per verified participant/session. Imported entries are restricted to historical activities; QR check-in is not enabled.';


CREATE OR REPLACE FUNCTION public.set_activity_status(p_activity_id uuid,p_new_status text)
RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_activity record; v_allowed boolean:=false;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_new_status IS NULL OR p_new_status NOT IN('published','ongoing','completed','cancelled')
 THEN RAISE EXCEPTION 'Unsupported activity status transition.'; END IF;
 SELECT id,status,is_historical,organizing_unit_id,starts_on,ends_on INTO v_activity
 FROM public.activities WHERE id=p_activity_id FOR UPDATE;
 IF v_activity.id IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
    AND NOT public.has_permission('events.manage',v_activity.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to change this activity.'; END IF;
 v_allowed:=CASE v_activity.status
   WHEN 'draft' THEN p_new_status IN('published','cancelled') OR (v_activity.is_historical AND p_new_status='completed')
   WHEN 'published' THEN p_new_status IN('ongoing','completed','cancelled')
   WHEN 'ongoing' THEN p_new_status IN('completed','cancelled')
   ELSE false END;
 IF NOT v_allowed THEN RAISE EXCEPTION 'This activity status transition is not permitted.'; END IF;
 IF p_new_status='ongoing'
    AND (now() AT TIME ZONE 'Asia/Manila')::date NOT BETWEEN v_activity.starts_on AND v_activity.ends_on
 THEN RAISE EXCEPTION 'An activity can be marked ongoing only within its scheduled date range.'; END IF;
 IF p_new_status='completed'
    AND v_activity.ends_on>(now() AT TIME ZONE 'Asia/Manila')::date
 THEN RAISE EXCEPTION 'An activity cannot be marked completed before its scheduled end date.'; END IF;
 UPDATE public.activities SET status=p_new_status,updated_at=now() WHERE id=p_activity_id;
 INSERT INTO public.activity_record_audit(activity_id,event_type,actor_person_id,event_details)
 VALUES(p_activity_id,'activity.status_changed',v_actor,
   jsonb_build_object('previous_status',v_activity.status,'new_status',p_new_status));
 RETURN TRUE;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_activity_participants(p_activity_id uuid)
RETURNS TABLE(
 participant_id uuid,participant_type text,display_name text,membership_number text,
 participation_role text,participation_status text,added_by_person_id uuid,
 verified_by_person_id uuid,verified_at timestamptz,created_at timestamptz
) LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_unit uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 SELECT organizing_unit_id INTO v_unit FROM public.activities WHERE id=p_activity_id;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('events.view',v_unit)
   AND NOT public.has_permission('events.manage',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to view participants for this activity.'; END IF;
 RETURN QUERY
 SELECT ap.id,ap.participant_type,
   CASE WHEN ap.participant_type IN ('member','applicant') THEN COALESCE(NULLIF(pe.preferred_name,''),pe.full_name)
        ELSE ap.non_member_full_name END,
   m.membership_number,ap.participation_role,ap.participation_status,
   ap.added_by_person_id,ap.verified_by_person_id,ap.verified_at,ap.created_at
 FROM public.activity_participants ap
 LEFT JOIN public.people pe ON pe.id=ap.person_id
 LEFT JOIN public.memberships m ON m.id=ap.membership_id
 WHERE ap.activity_id=p_activity_id
 ORDER BY 3,ap.created_at;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_activity_attendance(p_activity_id uuid)
RETURNS TABLE(
 attendance_id uuid,session_id uuid,session_name text,participant_id uuid,
 participant_name text,attendance_status text,attendance_source text,
 checked_in_at timestamptz,recorded_by_person_id uuid,notes text,created_at timestamptz
) LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_unit uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 SELECT organizing_unit_id INTO v_unit FROM public.activities WHERE id=p_activity_id;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('attendance.view',v_unit)
   AND NOT public.has_permission('attendance.manage',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to view attendance for this activity.'; END IF;
 RETURN QUERY
 SELECT ar.id,ar.session_id,s.session_name,ap.id,
   CASE WHEN ap.participant_type IN ('member','applicant') THEN COALESCE(NULLIF(pe.preferred_name,''),pe.full_name)
        ELSE ap.non_member_full_name END,
   ar.attendance_status,ar.attendance_source,ar.checked_in_at,
   ar.recorded_by_person_id,ar.notes,ar.created_at
 FROM public.activity_attendance_records ar
 JOIN public.activity_attendance_sessions s ON s.id=ar.session_id
 JOIN public.activity_participants ap ON ap.id=ar.participant_id
 LEFT JOIN public.people pe ON pe.id=ap.person_id
 WHERE ar.activity_id=p_activity_id
 ORDER BY s.starts_at,5;
END;
$function$;


-- Return the configured sessions for an activity, including sessions with no
-- attendance yet. This is needed by the activity manager's session interface.
CREATE OR REPLACE FUNCTION public.get_activity_attendance_sessions(p_activity_id uuid)
RETURNS TABLE(
 session_id uuid,session_name text,starts_at timestamptz,ends_at timestamptz,
 created_by_person_id uuid,created_at timestamptz
) LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_unit uuid;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 SELECT organizing_unit_id INTO v_unit FROM public.activities WHERE id=p_activity_id;
 IF v_unit IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('attendance.view',v_unit)
   AND NOT public.has_permission('attendance.manage',v_unit)
   AND NOT public.has_permission('events.view',v_unit)
   AND NOT public.has_permission('events.manage',v_unit)
 THEN RAISE EXCEPTION 'You do not have permission to view attendance sessions.'; END IF;
 RETURN QUERY SELECT s.id,s.session_name,s.starts_at,s.ends_at,s.created_by_person_id,s.created_at
 FROM public.activity_attendance_sessions s
 WHERE s.activity_id=p_activity_id ORDER BY s.starts_at,s.id;
END;
$function$;

-- Corrections preserve the original record ID and append a before/after
-- snapshot with the mandatory reason. The audit insert and row update are
-- part of the same transaction, so a failed audit write rolls back the edit.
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
 IF p_attendance_source IS NULL OR p_attendance_source NOT IN('manual','imported')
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
 IF p_attendance_source='imported' AND NOT v_row.is_historical
 THEN RAISE EXCEPTION 'Imported attendance is reserved for historical activities.'; END IF;

 IF p_attendance_status='present' THEN
   IF p_checked_in_at IS NULL THEN
     RAISE EXCEPTION 'A present attendance correction requires an explicit check-in timestamp.';
   END IF;
   v_checked:=p_checked_in_at;
   IF v_checked<v_row.starts_at OR v_checked>v_row.ends_at
   THEN RAISE EXCEPTION 'The check-in timestamp must fall within the attendance session.'; END IF;
   IF p_attendance_source='imported' AND p_checked_in_at IS NULL
   THEN RAISE EXCEPTION 'Imported present records require the original check-in timestamp.'; END IF;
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

-- A participant's recorded role may be corrected without changing identity,
-- membership linkage, or verification state. Every change requires a reason.
CREATE OR REPLACE FUNCTION public.correct_activity_participant_role(
 p_participant_id uuid,p_new_role text,p_correction_reason text
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_row record; v_new_role text;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_correction_reason IS NULL OR btrim(p_correction_reason)=''
 THEN RAISE EXCEPTION 'A correction reason is required.'; END IF;
 v_new_role:=NULLIF(btrim(p_new_role),'');
 SELECT ap.id,ap.activity_id,ap.participation_role,a.organizing_unit_id,a.status
 INTO v_row
 FROM public.activity_participants ap JOIN public.activities a ON a.id=ap.activity_id
 WHERE ap.id=p_participant_id FOR UPDATE OF ap,a;
 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Participant record not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('events.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to correct this participant record.'; END IF;
 IF v_row.status='cancelled' THEN RAISE EXCEPTION 'Participant details for a cancelled activity cannot be corrected.'; END IF;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(v_row.activity_id,p_participant_id,'participant.role_corrected',v_actor,
   jsonb_build_object('reason',btrim(p_correction_reason),
     'before',jsonb_build_object('participation_role',v_row.participation_role),
     'after',jsonb_build_object('participation_role',v_new_role)));
 UPDATE public.activity_participants SET participation_role=v_new_role,updated_at=now()
 WHERE id=p_participant_id;
 RETURN TRUE;
END;
$function$;


-- Correct descriptive activity details without changing its organizing unit,
-- historical classification, identity, or lifecycle status.
CREATE OR REPLACE FUNCTION public.correct_activity_details(
 p_activity_id uuid,p_title text,p_description text,p_activity_type text,
 p_starts_on date,p_ends_on date,p_venue text,p_responsible_person_id uuid,
 p_correction_reason text
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_row record;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_correction_reason IS NULL OR btrim(p_correction_reason)=''
 THEN RAISE EXCEPTION 'A correction reason is required.'; END IF;
 IF p_title IS NULL OR btrim(p_title)='' OR p_starts_on IS NULL
   OR p_ends_on IS NULL OR p_ends_on<p_starts_on
 THEN RAISE EXCEPTION 'A title and valid activity date range are required.'; END IF;
 IF p_responsible_person_id IS NOT NULL AND NOT EXISTS(
   SELECT 1 FROM public.people WHERE id=p_responsible_person_id AND is_active=TRUE)
 THEN RAISE EXCEPTION 'The responsible person does not exist or is inactive.'; END IF;

 SELECT a.id,a.title,a.description,a.activity_type,a.starts_on,a.ends_on,a.venue,
        a.responsible_person_id,a.organizing_unit_id,a.status,a.is_historical
 INTO v_row FROM public.activities a
 WHERE a.id=p_activity_id FOR UPDATE;
 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Activity not found.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('events.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to correct this activity.'; END IF;
 IF v_row.status='cancelled' THEN RAISE EXCEPTION 'A cancelled activity cannot be edited.'; END IF;
 IF v_row.is_historical
    AND p_ends_on>(now() AT TIME ZONE 'Asia/Manila')::date
 THEN RAISE EXCEPTION 'A historical activity cannot be corrected to end in the future.'; END IF;
 IF EXISTS(
   SELECT 1 FROM public.activity_attendance_sessions s
   WHERE s.activity_id=p_activity_id
     AND ((s.starts_at AT TIME ZONE 'Asia/Manila')::date<p_starts_on
       OR (s.ends_at AT TIME ZONE 'Asia/Manila')::date>p_ends_on)
 )
 THEN RAISE EXCEPTION 'The corrected activity dates must contain every existing attendance session.'; END IF;

 INSERT INTO public.activity_record_audit(activity_id,event_type,actor_person_id,event_details)
 VALUES(p_activity_id,'activity.details_corrected',v_actor,
   jsonb_build_object('reason',btrim(p_correction_reason),
     'before',jsonb_build_object('title',v_row.title,'description',v_row.description,
       'activity_type',v_row.activity_type,'starts_on',v_row.starts_on,'ends_on',v_row.ends_on,
       'venue',v_row.venue,'responsible_person_id',v_row.responsible_person_id),
     'after',jsonb_build_object('title',btrim(p_title),'description',NULLIF(btrim(p_description),''),
       'activity_type',NULLIF(btrim(p_activity_type),''),'starts_on',p_starts_on,'ends_on',p_ends_on,
       'venue',NULLIF(btrim(p_venue),''),'responsible_person_id',p_responsible_person_id)));
 UPDATE public.activities SET title=btrim(p_title),description=NULLIF(btrim(p_description),''),
   activity_type=NULLIF(btrim(p_activity_type),''),starts_on=p_starts_on,ends_on=p_ends_on,
   venue=NULLIF(btrim(p_venue),''),responsible_person_id=p_responsible_person_id,updated_at=now()
 WHERE id=p_activity_id;
 RETURN TRUE;
END;
$function$;

-- Correct a non-member's identifying details. Member identity is deliberately
-- immutable here and must continue to come from the official people/membership
-- records rather than being edited on an activity participation row.
CREATE OR REPLACE FUNCTION public.correct_activity_non_member_details(
 p_participant_id uuid,p_full_name text,p_contact text,p_correction_reason text
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_row record; v_name text; v_contact text;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_correction_reason IS NULL OR btrim(p_correction_reason)=''
 THEN RAISE EXCEPTION 'A correction reason is required.'; END IF;
 IF p_full_name IS NULL OR btrim(p_full_name)=''
 THEN RAISE EXCEPTION 'A non-member participant name is required.'; END IF;
 v_name:=btrim(p_full_name); v_contact:=NULLIF(btrim(p_contact),'');
 SELECT ap.id,ap.activity_id,ap.participant_type,ap.non_member_full_name,
        ap.non_member_contact,a.organizing_unit_id,a.status
 INTO v_row FROM public.activity_participants ap
 JOIN public.activities a ON a.id=ap.activity_id
 WHERE ap.id=p_participant_id FOR UPDATE OF ap,a;
 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Participant record not found.'; END IF;
 IF v_row.participant_type<>'non_member'
 THEN RAISE EXCEPTION 'Only non-member participant details can be corrected here.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('events.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to correct this participant.'; END IF;
 IF v_row.status='cancelled' THEN RAISE EXCEPTION 'Participant details for a cancelled activity cannot be corrected.'; END IF;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(v_row.activity_id,p_participant_id,'participant.details_corrected',v_actor,
   jsonb_build_object('reason',btrim(p_correction_reason),
     'before',jsonb_build_object('full_name',v_row.non_member_full_name,'contact',v_row.non_member_contact),
     'after',jsonb_build_object('full_name',v_name,'contact',v_contact)));
 UPDATE public.activity_participants SET non_member_full_name=v_name,
   non_member_contact=v_contact,updated_at=now() WHERE id=p_participant_id;
 RETURN TRUE;
END;
$function$;

-- Reopen a rejected participation record for review after a correction or
-- additional evidence. The rejection remains permanently visible in audit.
CREATE OR REPLACE FUNCTION public.reopen_activity_participant(
 p_participant_id uuid,p_reopening_reason text
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_row record;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_reopening_reason IS NULL OR btrim(p_reopening_reason)=''
 THEN RAISE EXCEPTION 'A reopening reason is required.'; END IF;
 SELECT ap.id,ap.activity_id,ap.participation_status,ap.rejection_reason,
        ap.added_by_person_id,ap.person_id,a.organizing_unit_id,a.status
 INTO v_row FROM public.activity_participants ap
 JOIN public.activities a ON a.id=ap.activity_id
 WHERE ap.id=p_participant_id FOR UPDATE OF ap,a;
 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Participant record not found.'; END IF;
 IF v_row.participation_status<>'rejected'
 THEN RAISE EXCEPTION 'Only rejected participant records can be reopened.'; END IF;
 IF v_row.status='cancelled' THEN RAISE EXCEPTION 'A participant record for a cancelled activity cannot be reopened.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT public.has_permission('events.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to reopen this participant record.'; END IF;
 IF v_row.added_by_person_id=v_actor OR v_row.person_id=v_actor
 THEN RAISE EXCEPTION 'You cannot reopen your own submitted or personal participation record.'; END IF;
 INSERT INTO public.activity_record_audit(activity_id,participant_id,event_type,actor_person_id,event_details)
 VALUES(v_row.activity_id,p_participant_id,'participant.reopened',v_actor,
   jsonb_build_object('previous_rejection_reason',v_row.rejection_reason,
     'reopening_reason',btrim(p_reopening_reason)));
 UPDATE public.activity_participants SET participation_status='pending',
   verified_by_person_id=NULL,verified_at=NULL,rejection_reason=NULL,updated_at=now()
 WHERE id=p_participant_id;
 RETURN TRUE;
END;
$function$;

-- Link an already verified internship service-hour record to the activity
-- attended by that applicant. The application, person, activity chapter,
-- verified applicant participation, and service-hour date must all agree.
CREATE OR REPLACE FUNCTION public.link_verified_service_hours_to_activity(
 p_service_hour_record_id uuid,p_activity_id uuid,p_link_reason text
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog','public'
AS $function$
DECLARE v_actor uuid; v_row record;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 IF p_link_reason IS NULL OR btrim(p_link_reason)=''
 THEN RAISE EXCEPTION 'A reason is required to link service hours to an activity.'; END IF;

 SELECT shr.id AS service_hour_id,shr.application_id,shr.person_id,shr.service_date,
        shr.hours_claimed,shr.verification_status,shr.activity_id AS current_activity_id,
        ma.chapter_unit_id,ap.id AS participant_id,ap.participation_status,
        a.organizing_unit_id,a.starts_on,a.ends_on,a.status AS activity_status
 INTO v_row
 FROM public.service_hour_records shr
 JOIN public.membership_applications ma ON ma.id=shr.application_id
 JOIN public.activities a ON a.id=p_activity_id
 JOIN public.activity_participants ap
   ON ap.activity_id=a.id AND ap.application_id=shr.application_id
  AND ap.person_id=shr.person_id AND ap.participant_type='applicant'
 WHERE shr.id=p_service_hour_record_id
 FOR UPDATE OF shr,a,ap;

 IF v_row.service_hour_id IS NULL
 THEN RAISE EXCEPTION 'The service-hour record and matching applicant participation were not found.'; END IF;
 IF v_row.chapter_unit_id<>v_row.organizing_unit_id
 THEN RAISE EXCEPTION 'The service-hour application and activity must belong to the same chapter.'; END IF;
 IF v_row.participation_status<>'verified'
 THEN RAISE EXCEPTION 'The applicant participation must be verified before linking service hours.'; END IF;
 IF v_row.verification_status<>'verified'
 THEN RAISE EXCEPTION 'Only verified service-hour records may be linked to an activity.'; END IF;
 IF v_row.service_date<v_row.starts_on OR v_row.service_date>v_row.ends_on
 THEN RAISE EXCEPTION 'The service date must fall within the activity date range.'; END IF;
 IF v_row.activity_status='cancelled'
 THEN RAISE EXCEPTION 'Service hours cannot be linked to a cancelled activity.'; END IF;
 IF v_row.current_activity_id IS NOT NULL AND v_row.current_activity_id<>p_activity_id
 THEN RAISE EXCEPTION 'This service-hour record is already linked to another activity.'; END IF;
 IF NOT public.is_subang_national_executive_president()
   AND NOT (
     public.has_permission('events.manage',v_row.organizing_unit_id)
     AND public.has_permission('service_hours.verify',v_row.organizing_unit_id)
   )
 THEN RAISE EXCEPTION 'Both activity-management and service-hour verification permissions are required.'; END IF;

 IF v_row.current_activity_id=p_activity_id THEN RETURN TRUE; END IF;

 INSERT INTO public.activity_record_audit(
   activity_id,participant_id,event_type,actor_person_id,event_details
 ) VALUES (
   p_activity_id,v_row.participant_id,'service_hours.linked',v_actor,
   jsonb_build_object('service_hour_record_id',v_row.service_hour_id,
     'application_id',v_row.application_id,'person_id',v_row.person_id,
     'service_date',v_row.service_date,'hours_claimed',v_row.hours_claimed,
     'reason',btrim(p_link_reason))
 );
 UPDATE public.service_hour_records SET activity_id=p_activity_id,updated_at=now()
 WHERE id=p_service_hour_record_id;
 RETURN TRUE;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_activity_attendance_sessions(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_attendance_sessions(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.correct_activity_details(uuid,text,text,text,date,date,text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.correct_activity_details(uuid,text,text,text,date,date,text,uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.correct_activity_non_member_details(uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.correct_activity_non_member_details(uuid,text,text,text) TO authenticated;
REVOKE ALL ON FUNCTION public.reopen_activity_participant(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reopen_activity_participant(uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.correct_activity_attendance(uuid,text,text,timestamptz,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.correct_activity_attendance(uuid,text,text,timestamptz,text,text) TO authenticated;
REVOKE ALL ON FUNCTION public.correct_activity_participant_role(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.correct_activity_participant_role(uuid,text,text) TO authenticated;


REVOKE ALL ON FUNCTION public.set_activity_status(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.set_activity_status(uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.get_activity_participants(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_participants(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.get_activity_attendance(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_activity_attendance(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.link_verified_service_hours_to_activity(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.link_verified_service_hours_to_activity(uuid,uuid,text) TO authenticated;

COMMIT;
