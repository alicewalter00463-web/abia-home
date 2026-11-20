# Supabase deployment and review notes

## Current status

The Stage 1 migration is committed on the development branch for review. It has **not** been applied to Supabase. No remote database, storage bucket, auth setting, or production deployment was changed.

## Before applying Stage 1

1. Confirm the Supabase project is the intended fresh AbiaHome project.
2. Take a database backup/snapshot if the project contains any data.
3. Review `supabase/migrations/20261120000000_stage1_profiles_roles.sql` in full.
4. Confirm the project uses Supabase Auth and that the migration can create its trigger on `auth.users`.
5. Apply only after explicit owner approval, then verify the enum, tables, trigger, grants, and RLS policies in the SQL editor.

## First administrator

Do not insert an administrator role until the owner's account exists and its UUID has been independently verified in Supabase Auth. Then run only the commented bootstrap insert at the bottom of the migration, replacing the placeholder with the exact UUID. Never derive the first admin from public signup metadata, email domain, or a user-editable profile field.

## Important boundary

The Stage 1 migration creates the identity/role foundation only. It does not create listings, verification requests, enquiries, reports, photo storage, or admin moderation actions. Those belong in later reviewed migrations. The current admin page remains a demo preview until server-side authorization and live workflows are implemented and tested.

## Configuration

- Copy `.env.example` to a local `.env` and fill in values from the intended Supabase project.
- Configure server environment variables in the hosting provider's secret/environment settings.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only. Never use a `VITE_` prefix for it and never put it in browser code.
- The Supabase URL and publishable key are intended for client use, but environment files are still excluded from Git to prevent accidental credential/configuration commits.
