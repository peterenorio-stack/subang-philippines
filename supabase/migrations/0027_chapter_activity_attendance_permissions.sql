-- 0027_chapter_activity_attendance_permissions.sql
-- Additive, idempotent chapter-scoped permissions for activity and attendance
-- workflows. Does not alter appointments, individual grants, audit access,
-- service-hour permissions, or existing National Executive President mappings.
-- Prepared for review; do not apply to Supabase without explicit approval.

BEGIN;

-- Fail safely if the reviewed position or permission catalog has changed.
DO $validation$
DECLARE
    v_position_count integer;
    v_permission_count integer;
BEGIN
    SELECT count(*)
    INTO v_position_count
    FROM public.positions p
    WHERE p.is_active = TRUE
      AND (p.id, p.title) IN (
        ('6cef8876-f8ff-4659-b91d-d6ecfd3f65d7'::uuid, 'Provincial Director'),
        ('cf95dd66-3667-46d9-9d95-c4b64a9fe383'::uuid, 'City Director'),
        ('87e264fd-05ff-4135-9569-1d0541319a10'::uuid, 'Municipal Director'),
        ('038ff9f2-7c7d-4024-b2ec-1616b173f5f4'::uuid, 'Deputy Director'),
        ('fc505a0c-d7a5-4cdc-844b-6f1146b733d1'::uuid, 'Executive President'),
        ('285829a8-e3f4-435e-b72d-d684f348d05f'::uuid, 'Executive Vice President'),
        ('ea4fdf23-b747-462f-a633-0cae352670b6'::uuid, 'Executive Secretary'),
        ('ce419898-b628-4934-bf2a-933fd89626ec'::uuid, 'HR & Membership Officer'),
        ('16f59bc4-45af-430e-bb0f-3cbeeed5ff8e'::uuid, 'HR & Membership Officer')
      );

    IF v_position_count <> 9 THEN
        RAISE EXCEPTION
          'Expected all 9 reviewed active chapter positions; found %. No permission mappings were added.',
          v_position_count;
    END IF;

    SELECT count(*)
    INTO v_permission_count
    FROM public.permissions
    WHERE code IN (
      'events.view', 'events.manage', 'attendance.view', 'attendance.manage'
    );

    IF v_permission_count <> 4 THEN
        RAISE EXCEPTION
          'Expected all 4 activity/attendance permissions; found %. No permission mappings were added.',
          v_permission_count;
    END IF;
END;
$validation$;

-- Chapter heads and their designated deputies receive full chapter-scoped
-- activity and attendance access. has_permission() still requires an active
-- appointment and enforces the appointment's organizational-unit scope.
WITH chapter_management_positions(position_id) AS (
    VALUES
      ('6cef8876-f8ff-4659-b91d-d6ecfd3f65d7'::uuid), -- Provincial Director
      ('cf95dd66-3667-46d9-9d95-c4b64a9fe383'::uuid), -- City Director
      ('87e264fd-05ff-4135-9569-1d0541319a10'::uuid), -- Municipal Director
      ('038ff9f2-7c7d-4024-b2ec-1616b173f5f4'::uuid), -- Community Deputy Director
      ('fc505a0c-d7a5-4cdc-844b-6f1146b733d1'::uuid), -- University/School Executive President
      ('285829a8-e3f4-435e-b72d-d684f348d05f'::uuid)  -- University/School Executive Vice President
),
chapter_management_permissions(permission_code) AS (
    VALUES
      ('events.view'),
      ('events.manage'),
      ('attendance.view'),
      ('attendance.manage')
)
INSERT INTO public.position_permissions (position_id, permission_id)
SELECT p.position_id, perm.id
FROM chapter_management_positions p
CROSS JOIN chapter_management_permissions wanted
JOIN public.permissions perm ON perm.code = wanted.permission_code
ON CONFLICT (position_id, permission_id) DO NOTHING;

-- Executive Secretaries and HR & Membership Officers receive view-only access.
-- The shared Executive Secretary position and the two distinct HR positions
-- remain separate catalog records; no position IDs are changed.
WITH chapter_view_positions(position_id) AS (
    VALUES
      ('ea4fdf23-b747-462f-a633-0cae352670b6'::uuid), -- Executive Secretary
      ('ce419898-b628-4934-bf2a-933fd89626ec'::uuid), -- Community HR & Membership Officer
      ('16f59bc4-45af-430e-bb0f-3cbeeed5ff8e'::uuid)  -- University/School HR & Membership Officer
),
chapter_view_permissions(permission_code) AS (
    VALUES
      ('events.view'),
      ('attendance.view')
)
INSERT INTO public.position_permissions (position_id, permission_id)
SELECT p.position_id, perm.id
FROM chapter_view_positions p
CROSS JOIN chapter_view_permissions wanted
JOIN public.permissions perm ON perm.code = wanted.permission_code
ON CONFLICT (position_id, permission_id) DO NOTHING;

COMMENT ON TABLE public.position_permissions IS
  'Baseline permissions by position. Chapter activity and attendance mappings are added by migration 0027; individual scoped grants remain separate.';

COMMIT;
