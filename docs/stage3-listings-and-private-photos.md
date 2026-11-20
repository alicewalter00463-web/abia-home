# Stage 3 listings and private photo storage

Status: migration prepared for review only. It has NOT been applied to Supabase.

Migration: `supabase/migrations/20261120020000_stage3_listings_private_photos.sql`

## Included

- Four marketplace categories: houses for rent, commercial rentals, houses for sale, and land for sale.
- Listings with owner, location, pricing, bedroom/bathroom counts, status, and timestamps.
- Listing statuses: draft, pending, approved, rejected, archived.
- New submissions are forced to pending; owner edits to approved/rejected listings return them to pending.
- Owner writes require an active marketplace role and a non-suspended account.
- Public reads are restricted to approved listings owned by non-suspended accounts.
- Admin review and featured-listing RPCs; administrators cannot approve, reject, or feature their own listings.
- Rejection requires a reason.
- Private Storage bucket for listing photos, with owner-folder upload/read/delete policies and admin read access.
- Listing image metadata records object paths, not public image URLs.

## Application work still required

- Generate Supabase TypeScript types after the migration is applied to a staging database.
- Build listing creation/edit forms and multi-image upload UI.
- Build short-lived signed URL generation for public approved listing photos. Do not make the bucket public.
- Build server-side admin endpoints/actions that call the review RPCs.
- Add automated RLS/RPC tests against a disposable Supabase project.
- Implement enquiry and WhatsApp contact workflows in later migrations.

## Deployment order

Review and test Stage 1, Stage 2, then Stage 3 in a staging Supabase project. Do not apply Stage 3 independently. No production database has been changed by preparing this migration.
