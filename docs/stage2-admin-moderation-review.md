# Stage 2 administrator moderation controls

Status: migration prepared for review only. It has NOT been applied to Supabase.

File: `supabase/migrations/20261120010000_stage2_admin_moderation_controls.sql`

## Included

- Append-only moderation action records for role grants/revocations and account suspension changes.
- Admin-only read access to moderation history.
- A role-management RPC that derives the acting administrator from `auth.uid()`; callers cannot nominate an actor.
- A suspension RPC that derives the acting administrator from `auth.uid()`.
- Required reasons for suspensions.
- Protection against an administrator removing or suspending their own account.
- A transaction-level advisory lock and last-active-admin checks to reduce the risk of accidentally removing the final active administrator.
- No direct client INSERT/UPDATE/DELETE permissions on the moderation log.

## Important boundaries

- These functions are not yet called by the website. No working admin user-management screen is claimed.
- The migration depends on Stage 1 and must be applied only after Stage 1 is approved and successfully deployed.
- Do not apply this migration before reviewing both SQL files together in a staging Supabase project.
- The project still needs automated database-level tests for RLS and RPC permissions before production use.
