-- 0012_chapter_membership_dossier_and_review_security.sql
-- Adds a chapter-scoped, non-private application dossier and hardens review initiation.
-- Private application details remain restricted to national HR access.

BEGIN;

CREATE OR REPLACE FUNCTION public.begin_membership_application_review(
    p_application_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_chapter_unit_id uuid;
    v_applicant_person_id uuid;
    v_current_status text;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people actor ON actor.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND actor.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT ma.chapter_unit_id, ma.person_id, ma.status
    INTO v_chapter_unit_id, v_applicant_person_id, v_current_status
    FROM public.membership_applications ma
    WHERE ma.id = p_application_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Membership application not found.';
    END IF;

    IF v_actor_person_id = v_applicant_person_id THEN
        RAISE EXCEPTION 'Applicants cannot review their own membership applications.';
    END IF;

    IF NOT public.has_permission(
        'membership_applications.process',
        v_chapter_unit_id
    ) THEN
        RAISE EXCEPTION 'You are not authorized to process applications in this chapter.';
    END IF;

    IF v_current_status <> 'submitted' THEN
        RAISE EXCEPTION
            'Only submitted applications can begin review. Current status: %.',
            v_current_status;
    END IF;

    UPDATE public.membership_applications
    SET status = 'under_review',
        updated_at = now()
    WHERE id = p_application_id;

    INSERT INTO public.membership_application_events (
        application_id,
        actor_person_id,
        event_type,
        previous_status,
        new_status,
        description,
        details
    )
    VALUES (
        p_application_id,
        v_actor_person_id,
        'review_started',
        'submitted',
        'under_review',
        'Application review started by an authorized chapter officer.',
        jsonb_build_object('chapter_unit_id', v_chapter_unit_id)
    );

    RETURN TRUE;
END;
$function$;


CREATE OR REPLACE FUNCTION public.get_chapter_membership_application_dossier(
    p_application_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_person_id uuid;
    v_application public.membership_applications%ROWTYPE;
    v_result jsonb;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people actor ON actor.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND actor.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'An active Subang person profile is required.';
    END IF;

    SELECT *
    INTO v_application
    FROM public.membership_applications ma
    WHERE ma.id = p_application_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Membership application not found.';
    END IF;

    IF v_actor_person_id = v_application.person_id THEN
        RAISE EXCEPTION 'Applicants cannot access the chapter processing dossier for their own applications.';
    END IF;

    IF NOT (
        public.has_permission('membership_applications.process', v_application.chapter_unit_id)
        OR public.has_permission('internships.manage', v_application.chapter_unit_id)
        OR public.has_permission('service_hours.record', v_application.chapter_unit_id)
        OR public.has_permission('service_hours.verify', v_application.chapter_unit_id)
        OR public.has_permission('membership_applications.endorse', v_application.chapter_unit_id)
    ) THEN
        RAISE EXCEPTION 'You are not authorized to view this chapter membership dossier.';
    END IF;

    SELECT jsonb_build_object(
        'application', jsonb_build_object(
            'id', v_application.id,
            'application_number', v_application.application_number,
            'status', v_application.status,
            'submitted_at', v_application.submitted_at,
            'updated_at', v_application.updated_at,
            'chapter_id', chapter.id,
            'chapter_code', chapter.code,
            'chapter_name', chapter.name,
            'chapter_level', chapter.chapter_level,
            'applicant', jsonb_build_object(
                'person_id', applicant.id,
                'full_name', applicant.full_name,
                'preferred_name', applicant.preferred_name
            )
        ),
        'assessments', COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', a.id,
                    'assessment_type', a.assessment_type,
                    'assessment_date', a.assessment_date,
                    'findings', a.findings,
                    'recommendation', a.recommendation,
                    'outcome', a.outcome,
                    'assessed_by_person_id', a.assessed_by_person_id,
                    'assessed_by_name', assessor.full_name,
                    'created_at', a.created_at
                ) ORDER BY a.assessment_date, a.created_at
            )
            FROM public.membership_assessments a
            JOIN public.people assessor ON assessor.id = a.assessed_by_person_id
            WHERE a.application_id = v_application.id
        ), '[]'::jsonb),
        'internship', (
            SELECT jsonb_build_object(
                'id', ir.id,
                'starts_on', ir.starts_on,
                'expected_completion_on', ir.expected_completion_on,
                'status', ir.status,
                'supervisor_person_id', ir.supervisor_person_id,
                'supervisor_name', supervisor.full_name,
                'completed_on', ir.completed_on,
                'completion_remarks', ir.completion_remarks,
                'created_at', ir.created_at,
                'updated_at', ir.updated_at
            )
            FROM public.internship_records ir
            JOIN public.people supervisor ON supervisor.id = ir.supervisor_person_id
            WHERE ir.application_id = v_application.id
            ORDER BY ir.created_at DESC
            LIMIT 1
        ),
        'service_hours', jsonb_build_object(
            'records', COALESCE((
                SELECT jsonb_agg(
                    jsonb_build_object(
                        'id', shr.id,
                        'service_date', shr.service_date,
                        'activity_title', shr.activity_title,
                        'activity_description', shr.activity_description,
                        'hours_claimed', shr.hours_claimed,
                        'evidence_reference', shr.evidence_reference,
                        'verification_status', shr.verification_status,
                        'submitted_by_person_id', shr.submitted_by_person_id,
                        'submitted_by_name', submitter.full_name,
                        'verified_by_person_id', shr.verified_by_person_id,
                        'verified_by_name', verifier.full_name,
                        'verified_at', shr.verified_at,
                        'rejection_reason', shr.rejection_reason,
                        'created_at', shr.created_at
                    ) ORDER BY shr.service_date, shr.created_at
                )
                FROM public.service_hour_records shr
                JOIN public.people submitter ON submitter.id = shr.submitted_by_person_id
                LEFT JOIN public.people verifier ON verifier.id = shr.verified_by_person_id
                WHERE shr.application_id = v_application.id
            ), '[]'::jsonb),
            'totals', COALESCE((
                SELECT jsonb_build_object(
                    'claimed_hours', COALESCE(SUM(shr.hours_claimed), 0),
                    'verified_hours', COALESCE(SUM(shr.hours_claimed) FILTER (
                        WHERE shr.verification_status = 'verified'
                    ), 0),
                    'pending_hours', COALESCE(SUM(shr.hours_claimed) FILTER (
                        WHERE shr.verification_status = 'pending'
                    ), 0),
                    'rejected_hours', COALESCE(SUM(shr.hours_claimed) FILTER (
                        WHERE shr.verification_status = 'rejected'
                    ), 0),
                    'record_count', COUNT(*)
                )
                FROM public.service_hour_records shr
                WHERE shr.application_id = v_application.id
            ), jsonb_build_object(
                'claimed_hours', 0,
                'verified_hours', 0,
                'pending_hours', 0,
                'rejected_hours', 0,
                'record_count', 0
            ))
        ),
        'examinations', COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', e.id,
                    'examination_date', e.examination_date,
                    'score', e.score,
                    'maximum_score', e.maximum_score,
                    'passing_score', e.passing_score,
                    'result', e.result,
                    'remarks', e.remarks,
                    'examined_by_person_id', e.examined_by_person_id,
                    'examined_by_name', examiner.full_name,
                    'created_at', e.created_at
                ) ORDER BY e.examination_date, e.created_at
            )
            FROM public.membership_examinations e
            JOIN public.people examiner ON examiner.id = e.examined_by_person_id
            WHERE e.application_id = v_application.id
        ), '[]'::jsonb),
        'chapter_endorsements', COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', ce.id,
                    'endorsement_date', ce.endorsement_date,
                    'recommendation', ce.recommendation,
                    'justification', ce.justification,
                    'remarks', ce.remarks,
                    'endorsed_by_person_id', ce.endorsed_by_person_id,
                    'endorsed_by_name', endorser.full_name,
                    'created_at', ce.created_at
                ) ORDER BY ce.endorsement_date, ce.created_at
            )
            FROM public.membership_chapter_endorsements ce
            JOIN public.people endorser ON endorser.id = ce.endorsed_by_person_id
            WHERE ce.application_id = v_application.id
        ), '[]'::jsonb),
        'events', COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', ev.id,
                    'event_type', ev.event_type,
                    'previous_status', ev.previous_status,
                    'new_status', ev.new_status,
                    'description', ev.description,
                    'actor_person_id', ev.actor_person_id,
                    'actor_name', event_actor.full_name,
                    'created_at', ev.created_at
                ) ORDER BY ev.created_at, ev.id
            )
            FROM public.membership_application_events ev
            LEFT JOIN public.people event_actor ON event_actor.id = ev.actor_person_id
            WHERE ev.application_id = v_application.id
        ), '[]'::jsonb)
    )
    INTO v_result
    FROM public.organizational_units chapter
    JOIN public.people applicant ON applicant.id = v_application.person_id
    WHERE chapter.id = v_application.chapter_unit_id;

    RETURN v_result;
END;
$function$;


-- Include chapter endorsement-only officers in their scoped processing workspace.
CREATE OR REPLACE FUNCTION public.get_chapter_membership_processing_options()
RETURNS TABLE (
    chapter_id uuid,
    chapter_code text,
    chapter_name text,
    chapter_level text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_actor_person_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND pe.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'No active person profile was found.';
    END IF;

    RETURN QUERY
    SELECT ou.id, ou.code, ou.name, ou.chapter_level
    FROM public.organizational_units ou
    WHERE ou.unit_type = 'chapter'
      AND ou.is_active = TRUE
      AND (
          public.has_permission('membership_applications.process', ou.id)
          OR public.has_permission('internships.manage', ou.id)
          OR public.has_permission('service_hours.record', ou.id)
          OR public.has_permission('service_hours.verify', ou.id)
          OR public.has_permission('membership_applications.endorse', ou.id)
      )
    ORDER BY ou.name;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_chapter_membership_application_register(
    p_chapter_id uuid,
    p_status text DEFAULT NULL,
    p_limit integer DEFAULT 100,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    application_id uuid,
    application_number text,
    applicant_name text,
    chapter_name text,
    chapter_type text,
    application_status text,
    submitted_at timestamptz,
    last_updated_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
SET "TimeZone" TO 'Asia/Manila'
AS $function$
DECLARE
    v_actor_person_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication is required.';
    END IF;

    SELECT up.person_id
    INTO v_actor_person_id
    FROM public.user_profiles up
    JOIN public.people pe ON pe.id = up.person_id
    WHERE up.auth_user_id = auth.uid()
      AND pe.is_active = TRUE;

    IF v_actor_person_id IS NULL THEN
        RAISE EXCEPTION 'No active person profile was found.';
    END IF;

    IF p_chapter_id IS NULL THEN
        RAISE EXCEPTION 'A chapter is required.';
    END IF;

    IF NOT (
        public.has_permission('membership_applications.process', p_chapter_id)
        OR public.has_permission('internships.manage', p_chapter_id)
        OR public.has_permission('service_hours.record', p_chapter_id)
        OR public.has_permission('service_hours.verify', p_chapter_id)
        OR public.has_permission('membership_applications.endorse', p_chapter_id)
    ) THEN
        RAISE EXCEPTION 'You are not authorized to view membership processing records for this chapter.';
    END IF;

    IF p_status IS NOT NULL AND p_status NOT IN (
        'submitted', 'under_review', 'internship', 'membership_interview',
        'examination', 'chapter_endorsement', 'hr_validation',
        'for_final_approval', 'approved', 'rejected', 'withdrawn', 'deferred'
    ) THEN
        RAISE EXCEPTION 'The requested application status is invalid.';
    END IF;

    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100
       OR p_offset IS NULL OR p_offset < 0 THEN
        RAISE EXCEPTION 'Invalid pagination parameters.';
    END IF;

    RETURN QUERY
    SELECT
        ma.id,
        ma.application_number,
        applicant.full_name,
        chapter.name,
        chapter.chapter_type,
        ma.status,
        ma.submitted_at,
        ma.updated_at
    FROM public.membership_applications ma
    JOIN public.people applicant ON applicant.id = ma.person_id
    JOIN public.organizational_units chapter ON chapter.id = ma.chapter_unit_id
    WHERE ma.chapter_unit_id = p_chapter_id
      AND (p_status IS NULL OR ma.status = p_status)
    ORDER BY ma.submitted_at DESC, ma.id DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_chapter_membership_application_dossier(uuid)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_chapter_membership_application_dossier(uuid)
    TO authenticated;

COMMIT;
