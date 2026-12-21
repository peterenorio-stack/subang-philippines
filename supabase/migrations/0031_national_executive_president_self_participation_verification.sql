-- 0031_national_executive_president_self_participation_verification.sql
-- Permit the National Executive President to verify their own member/applicant
-- participation record. Self-verification is approval-only and explicitly audited.
-- All other officers remain subject to independent verification.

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
 v_self_verification boolean;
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

 v_self_verification:=v_row.participant_type IN ('member','applicant')
   AND v_row.person_id=v_actor;

 -- Only the National Executive President may verify their own participation,
 -- and only by approving it. Self-rejection remains prohibited.
 IF v_self_verification AND (NOT v_president OR p_decision<>'verified')
 THEN RAISE EXCEPTION 'Only the National Executive President may verify their own participation, and self-verification is approval-only.'; END IF;

 -- Ordinary submitters cannot approve or reject records they submitted.
 -- The NEP may verify a record they submitted when it belongs to another person.
 v_submitter_override:=v_row.added_by_person_id=v_actor AND v_president
   AND p_decision='verified' AND NOT v_self_verification;

 IF v_row.added_by_person_id=v_actor
    AND NOT v_submitter_override
    AND NOT v_self_verification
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
     'self_verification',v_self_verification,
     'self_verification_basis',CASE WHEN v_self_verification
       THEN 'National Executive President self-verification authority'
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
 'Verifies or rejects activity participation. Ordinary officers cannot verify their own participation or records they submitted. The National Executive President may verify their own member/applicant participation by approval only, with an explicit immutable audit entry; the NEP may also verify a record they submitted when it belongs to another person.';

COMMIT;
