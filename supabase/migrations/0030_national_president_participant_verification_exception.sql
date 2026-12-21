-- 0030_national_president_participant_verification_exception.sql
-- Allow the National Executive President to verify a participant record
-- they personally submitted, but never a record belonging to themselves.
-- The exception is limited to approval (not rejection) and is explicitly audited.

BEGIN;

CREATE OR REPLACE FUNCTION public.verify_activity_participant(
 p_participant_id uuid,p_decision text,p_rejection_reason text DEFAULT NULL
) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
 v_actor uuid;
 v_row record;
 v_president boolean;
 v_submitter_override boolean;
BEGIN
 v_actor:=public.activity_current_actor_person_id();
 v_president:=public.is_subang_national_executive_president();

 IF p_decision IS NULL OR p_decision NOT IN('verified','rejected')
 THEN RAISE EXCEPTION 'Decision must be verified or rejected.'; END IF;
 IF p_decision='rejected' AND (p_rejection_reason IS NULL OR btrim(p_rejection_reason)='')
 THEN RAISE EXCEPTION 'A rejection reason is required.'; END IF;

 SELECT ap.*,a.organizing_unit_id,a.status AS activity_status
 INTO v_row
 FROM public.activity_participants ap
 JOIN public.activities a ON a.id=ap.activity_id
 WHERE ap.id=p_participant_id
 FOR UPDATE OF ap,a;

 IF v_row.id IS NULL THEN RAISE EXCEPTION 'Participant record not found.'; END IF;
 IF v_row.activity_status='cancelled'
 THEN RAISE EXCEPTION 'Participants in a cancelled activity cannot be verified.'; END IF;

 IF NOT v_president
    AND NOT public.has_permission('events.manage',v_row.organizing_unit_id)
 THEN RAISE EXCEPTION 'You do not have permission to verify participants.'; END IF;

 IF v_row.participation_status<>'pending'
 THEN RAISE EXCEPTION 'Only pending records can be decided.'; END IF;

 -- A participant must never verify their own participation, including the
 -- National Executive President.
 IF v_row.participant_type IN ('member','applicant') AND v_row.person_id=v_actor
 THEN RAISE EXCEPTION 'You cannot verify your own participation record.'; END IF;

 -- Ordinary submitters cannot approve or reject records they submitted.
 -- The National Executive President receives a narrowly scoped exception
 -- only to approve (verify), never to reject, a record they submitted.
 v_submitter_override:=v_row.added_by_person_id=v_actor AND v_president
   AND p_decision='verified';

 IF v_row.added_by_person_id=v_actor AND NOT v_submitter_override
 THEN RAISE EXCEPTION 'You cannot verify or reject a record you submitted.'; END IF;

 IF p_decision='verified' THEN
   UPDATE public.activity_participants
   SET participation_status='verified',
       verified_by_person_id=v_actor,
       verified_at=now(),
       rejection_reason=NULL,
       updated_at=now()
   WHERE id=p_participant_id;
 ELSE
   UPDATE public.activity_participants
   SET participation_status='rejected',
       verified_by_person_id=NULL,
       verified_at=NULL,
       rejection_reason=btrim(p_rejection_reason),
       updated_at=now()
   WHERE id=p_participant_id;
 END IF;

 INSERT INTO public.activity_record_audit(
   activity_id,participant_id,event_type,actor_person_id,event_details
 )
 VALUES(
   v_row.activity_id,
   p_participant_id,
   'participant.'||p_decision,
   v_actor,
   jsonb_build_object(
     'reason',CASE WHEN p_decision='rejected' THEN btrim(p_rejection_reason) ELSE NULL END,
     'verification_override',v_submitter_override,
     'override_basis',CASE WHEN v_submitter_override
       THEN 'National Executive President approval exception for a record personally submitted'
       ELSE NULL END,
     'submitted_by_person_id',v_row.added_by_person_id
   )
 );

 RETURN TRUE;
END;
$function$;

REVOKE ALL ON FUNCTION public.verify_activity_participant(uuid,text,text)
 FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.verify_activity_participant(uuid,text,text)
 TO authenticated;

COMMENT ON FUNCTION public.verify_activity_participant(uuid,text,text) IS
 'Verifies or rejects activity participation. Submitter separation applies by default; the National Executive President may verify a record they submitted only when it belongs to another person. The exception is audited and does not permit self-verification.';

COMMIT;
