-- 0026_activity_participation_foundation.sql
-- Foundation for the organization-wide activity and permanent participation registry.
-- Includes members and non-member volunteers without inventing memberships.
-- Preserves the existing internship service-hour workflow.
-- Prepared for review; do not apply to Supabase without explicit approval.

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
        CHECK (participant_type IN ('member', 'non_member')),
    membership_id uuid,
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
            AND person_id IS NOT NULL
            AND non_member_full_name IS NULL
            AND non_member_contact IS NULL
        )
        OR
        (
            participant_type = 'non_member'
            AND membership_id IS NULL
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
        ON DELETE RESTRICT
);

CREATE UNIQUE INDEX activity_participants_one_member_per_activity_idx
    ON public.activity_participants (activity_id, membership_id)
    WHERE participant_type = 'member';

CREATE INDEX activity_participants_activity_status_idx
    ON public.activity_participants (activity_id, participation_status);

CREATE INDEX activity_participants_person_idx
    ON public.activity_participants (person_id)
    WHERE person_id IS NOT NULL;

ALTER TABLE public.activity_participants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.activity_participants FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.activity_participants IS
    'Permanent activity participation records for members and non-member volunteers. A non-member record is not a membership or account.';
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

COMMIT;
