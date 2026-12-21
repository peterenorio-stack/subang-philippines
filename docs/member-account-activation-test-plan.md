# Member Account Activation Redesign: Development Test Plan

This workflow is staged on `feature/qr-attendance-operations`. The SQL migration is a review artifact and is **not applied automatically**. Do not apply it to production during development testing.

## Before testing

1. Confirm the Supabase project is the Subang development project.
2. Review and apply `supabase/migrations/0037_member_account_activation_redesign.sql` to development only.
3. Deploy the feature branch to a test environment with the development Supabase URL and anon key, plus the existing Resend API key.
4. Set `NEXT_PUBLIC_SITE_URL` to the exact HTTPS URL of the test deployment (for example, the approved Vercel preview URL or the production domain only when testing production). The invitation route fails closed if no trusted URL is configured; it does not trust an arbitrary request Host header.
5. Confirm the sender `noreply@subangphilippines.org` is authorized in Resend.
6. Sign in to the admin portal with an authorized NEP or HR/Membership account.

## Resolve the existing test request first

The earlier request for Dennis was submitted under the currently authenticated Peter account. Do not approve it.

1. Open Admin → Membership Management.
2. Find the pending request whose verified account email is the account that submitted the test request.
3. Use **Withdraw my request**. This changes its status to cancelled and preserves its request record and audit trail.
4. Refresh the request list and confirm it is no longer pending.

This must happen before a new invitation can be claimed for the same membership.

## HR-initiated invitation test

1. In Member Account Activation, enter an active legacy/direct membership number and the member's own email address.
2. Send the invitation.
3. Confirm the email arrives and the unclaimed invitation appears in the admin list.
4. Open the invitation in a browser session signed out of any officer account.
5. Create or sign in to the member's account using the exact invited email.
6. If creating an account, verify the email and confirm the browser returns to the invitation.
7. Accept the invitation. Confirm a pending verification request appears in the admin list.
8. Approve only after independently verifying the member's identity.
9. Confirm the member account links to the existing person and membership. Confirm no new person or membership was created.

## Negative invitation tests

- Sign in with a different verified email and attempt to claim the invitation. It must be rejected.
- Attempt to claim the same invitation a second time. It must be rejected.
- Revoke an unclaimed invitation and attempt to use its link. It must be rejected.
- Let an invitation expire and attempt to claim it. It must be marked expired and rejected.
- Reissue an invitation. The previous pending link must stop working.
- Attempt to invite the officer's own signed-in email. It must be rejected.
- Attempt to claim an invitation with an account already linked to another person. It must be rejected.
- Attempt to approve or reject a request using the same account that submitted it. It must be rejected.

## Member-initiated legacy request test

1. Use a new, unlinked member portal account with a verified email.
2. Submit an active legacy/direct membership number.
3. Confirm the request records the verified email at submission time.
4. Change the account email and verify the new email. HR approval of the old request must be rejected because the email changed.
5. Submit a new request under the correct verified email and have an authorized HR/NEP reviewer independently verify identity.
6. Confirm approval links only the existing person record.

## Enrollment duplicate-person test

1. Open National Membership Enrollment.
2. Choose **Create a new person record** and enter a name already present in the people register.
3. Run **Check existing person records**. Confirm the matching person appears, including whether that person already has a membership number.
4. If it is the same person, switch to **Select an existing person record** and select that record instead of creating a duplicate.
5. Only confirm a new person when the matches are genuinely different individuals.

## Integrity checks after testing

- One pending activation request per membership and per auth account remains enforced.
- One auth account per person and one person per auth account remain enforced.
- Invitation tokens are stored as hashes, expire, and can only be claimed once by the intended verified email.
- Requests, invitations, approvals, rejections, cancellations, revocations, and expirations retain audit history.
- No test changes are promoted to production until all scenarios pass and the migration is reviewed.
