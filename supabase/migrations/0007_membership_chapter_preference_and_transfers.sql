-- 0007_membership_chapter_preference_and_transfers.sql
-- Additive schema only. Does not change existing membership decisions or records.
-- Apply manually in Supabase SQL Editor after review.

BEGIN;

-- Keep the applicant's original chapter preference separately from the chapter
-- currently responsible for processing and endorsement.
ALTER TABLE public.membership_applications
    ADD COLUMN preferred_chapter_unit_id uuid;

UPDATE public.membership_applications
SET preferred_chapter_unit_id = chapter_unit_id
WHERE preferred_chapter_unit_id IS NULL;

ALTER TABLE public.membership_applications
    ALTER COLUMN preferred_chapter_unit_id SET NOT NULL;

ALTER TABLE public.membership_applications
    ADD CONSTRAINT membership_applications_preferred_chapter_fkey
    FOREIGN KEY (preferred_chapter_unit_id)
    REFERENCES public.organizational_units(id)
    ON DELETE RESTRICT;

CREATE INDEX membership_applications_preferred_chapter_idx
    ON public.membership_applications (preferred_chapter_unit_id);

ALTER TABLE public.membership_applications
    ADD CONSTRAINT membership_applications_preferred_chapter_is_chapter_check
    CHECK (
        preferred_chapter_unit_id <> '00000000-0000-0000-0000-000000000000'::uuid
    );

-- Sensitive application form payload. Access will be provided only through
-- narrowly scoped SECURITY DEFINER functions added in a later migration.
CREATE TABLE public.membership_application_details (
    application_id uuid PRIMARY KEY
        REFERENCES public.membership_applications(id) ON DELETE RESTRICT,
    submitted_details jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT membership_application_details_object_check
        CHECK (jsonb_typeof(submitted_details) = 'object')
);

ALTER TABLE public.membership_application_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.membership_application_details
    FROM PUBLIC, anon, authenticated;

-- A transfer request is not itself a transfer. The current membership chapter
-- changes only after a separately authorized approval function is executed.
CREATE TABLE public.membership_chapter_transfer_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    from_chapter_unit_id uuid NOT NULL
        REFERENCES public.organizational_units(id) ON DELETE RESTRICT,
    requested_chapter_unit_id uuid NOT NULL
        REFERENCES public.organizational_units(id) ON DELETE RESTRICT,
    requested_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    request_reason text NOT NULL,
    status text NOT NULL DEFAULT 'pending',
    reviewed_by_person_id uuid
        REFERENCES public.people(id) ON DELETE RESTRICT,
    reviewed_at timestamptz,
    review_reason text,
    effective_on date,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT membership_transfer_distinct_chapters_check
        CHECK (from_chapter_unit_id <> requested_chapter_unit_id),
    CONSTRAINT membership_transfer_reason_check
        CHECK (length(btrim(request_reason)) > 0),
    CONSTRAINT membership_transfer_review_reason_check
        CHECK (review_reason IS NULL OR length(btrim(review_reason)) > 0),
    CONSTRAINT membership_transfer_status_check
        CHECK (status IN ('pending', 'approved', 'rejected', 'withdrawn')),
    CONSTRAINT membership_transfer_review_state_check
        CHECK (
            (status = 'pending' AND reviewed_by_person_id IS NULL
                AND reviewed_at IS NULL AND effective_on IS NULL)
            OR
            (status = 'approved' AND reviewed_by_person_id IS NOT NULL
                AND reviewed_at IS NOT NULL AND effective_on IS NOT NULL)
            OR
            (status IN ('rejected', 'withdrawn')
                AND reviewed_by_person_id IS NOT NULL
                AND reviewed_at IS NOT NULL AND effective_on IS NULL)
        )
);

CREATE INDEX membership_chapter_transfer_requests_membership_idx
    ON public.membership_chapter_transfer_requests (membership_id, created_at DESC);

CREATE INDEX membership_chapter_transfer_requests_status_idx
    ON public.membership_chapter_transfer_requests (status, created_at);

-- At most one pending transfer request per membership.
CREATE UNIQUE INDEX membership_one_pending_transfer_per_membership
    ON public.membership_chapter_transfer_requests (membership_id)
    WHERE status = 'pending';

ALTER TABLE public.membership_chapter_transfer_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.membership_chapter_transfer_requests
    FROM PUBLIC, anon, authenticated;

-- Immutable record of chapter affiliation. The initial assignment is recorded
-- for existing memberships; subsequent approved transfers append new rows.
CREATE TABLE public.membership_chapter_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    membership_id uuid NOT NULL
        REFERENCES public.memberships(id) ON DELETE RESTRICT,
    event_type text NOT NULL,
    previous_chapter_unit_id uuid
        REFERENCES public.organizational_units(id) ON DELETE RESTRICT,
    new_chapter_unit_id uuid NOT NULL
        REFERENCES public.organizational_units(id) ON DELETE RESTRICT,
    transfer_request_id uuid
        REFERENCES public.membership_chapter_transfer_requests(id) ON DELETE RESTRICT,
    authorized_by_person_id uuid NOT NULL
        REFERENCES public.people(id) ON DELETE RESTRICT,
    effective_on date NOT NULL,
    reason text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT membership_chapter_history_event_type_check
        CHECK (event_type IN ('initial_assignment', 'transfer')),
    CONSTRAINT membership_chapter_history_shape_check
        CHECK (
            (event_type = 'initial_assignment'
                AND previous_chapter_unit_id IS NULL
                AND transfer_request_id IS NULL)
            OR
            (event_type = 'transfer'
                AND previous_chapter_unit_id IS NOT NULL
                AND previous_chapter_unit_id <> new_chapter_unit_id
                AND transfer_request_id IS NOT NULL)
        ),
    CONSTRAINT membership_chapter_history_transfer_request_key
        UNIQUE (transfer_request_id)
);

CREATE INDEX membership_chapter_history_membership_idx
    ON public.membership_chapter_history (membership_id, effective_on, created_at);

ALTER TABLE public.membership_chapter_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.membership_chapter_history
    FROM PUBLIC, anon, authenticated;

-- Seed one baseline affiliation event per existing membership. This records
-- the current known chapter without inventing any prior transfer history.
INSERT INTO public.membership_chapter_history (
    membership_id,
    event_type,
    previous_chapter_unit_id,
    new_chapter_unit_id,
    transfer_request_id,
    authorized_by_person_id,
    effective_on,
    reason,
    created_at
)
SELECT
    m.id,
    'initial_assignment',
    NULL,
    m.chapter_unit_id,
    NULL,
    m.approved_by_person_id,
    (m.approved_at AT TIME ZONE 'Asia/Manila')::date,
    'Baseline chapter affiliation recorded during the chapter-history migration.',
    m.approved_at
FROM public.memberships m
WHERE NOT EXISTS (
    SELECT 1
    FROM public.membership_chapter_history h
    WHERE h.membership_id = m.id
      AND h.event_type = 'initial_assignment'
);

-- Reuse the database's existing immutable-event guard.
CREATE TRIGGER membership_chapter_history_prevent_update_delete
    BEFORE UPDATE OR DELETE ON public.membership_chapter_history
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_membership_event_mutation();

CREATE TRIGGER membership_chapter_history_prevent_truncate
    BEFORE TRUNCATE ON public.membership_chapter_history
    FOR EACH STATEMENT
    EXECUTE FUNCTION public.prevent_membership_event_mutation();

COMMIT;
