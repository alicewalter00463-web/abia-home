# AbiaHome secure admin foundation

Status: implementation plan for review. This document does not change the Supabase project or enable live admin access.

## Repository findings (20 November 2026)

- The current `/admin` route is a client-rendered preview with hard-coded sample statistics and listings.
- The preview explicitly disables approval/rejection controls and says it is not a secure admin area.
- The repository has a Supabase client and a server-side `requireSupabaseAuth` middleware, but the middleware only validates a signed-in user. It does not check an AbiaHome admin role.
- No Supabase migration files were found in the repository tree. The generated Supabase types therefore do not yet establish the approved AbiaHome role schema.
- Sign-in and role-management flows are not yet implemented.
- No database changes, deployments, merges, or publishing actions were made as part of this preparation.

## Required security design

1. Authenticate requests on the server. Never rely on a hidden button, client-side route check, or a role value stored in browser storage.
2. After validating the Supabase access token, resolve the caller's active role from the database on the server.
3. Permit the admin area and all admin data/actions only when the caller has the `admin` role and is not suspended.
4. A normal user starts as `seeker`. Users may request/add only the permitted non-admin roles: `landlord`, `agent`, and `seller`.
5. Only an existing admin may grant or remove the `admin` role. A user must never be able to grant themselves admin or change their own suspension status.
6. Keep profile data public-safe. Restrict role records, verification documents, moderation history, and private listing media using row-level security and server-authorized access.
7. Keep the existing preview clearly labelled as demo until authentication and database-backed records are implemented and tested.

## Implementation sequence

- Stage 1: prepare and review SQL for profiles, roles, the automatic seeker profile/role trigger, helper functions, RLS policies, and first-admin bootstrap. Do not run the SQL until the project owner explicitly approves it.
- Stage 2: add server-side admin authorization and an access-denied/sign-in experience.
- Stage 3: connect the admin dashboard to real listings and implement audited approve/reject actions.
- Stage 4: add user, verification, report, and moderation-history workflows.
- Stage 5: add automated authorization/RLS tests and run lint, tests, and production build.

## Acceptance checks before calling the admin area secure

- Signed-out visitor cannot load admin data or invoke admin actions.
- Signed-in seeker, landlord, agent, and seller cannot access admin data or invoke admin actions.
- Suspended account is denied, even if it previously had an admin role.
- Admin can perform permitted moderation actions; each action is recorded.
- No user can grant themselves admin or change their own suspension state.
- RLS denies direct client requests that bypass the UI.
- Private documents and unpublished listing photos cannot be fetched through public URLs.
