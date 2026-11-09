# AbiaHome database setup — staged implementation

Nothing on the homepage changes. The site keeps showing its demo listings until a later stage connects real ones. Nothing is published. No login settings are changed.

Each stage is one database change. I run it, check it, and report back before starting the next one.

## Stage 1: Accounts, roles and admin protection
- Create the list of roles: seeker, landlord, agent, seller and admin.
- Create the list of listing statuses: draft, pending, approved, rejected and archived.
- **profiles**: holds only details that are safe to show publicly: name, display name, photo, city, bio and agency or company name. It also has a "suspended" switch. A profile is created automatically when someone signs up.
- **user_roles**: everyone starts as a seeker. Users can add or remove landlord, agent and seller for themselves at once.
- Shared checks: "is this person an admin?", "has this person got this role?" and "is this account active (not suspended)?"
- **Admin protection:** only an existing admin can add or remove admin. A database rule blocks it for everyone else, even if they try to go around the app. Users can't un-suspend themselves.
- **First admin:** nobody can make themselves the first admin. Once you've signed up, you run one line in the Supabase SQL editor (I'll give it to you), or you ask me and name the email. That's the only way to create the first admin.

## Stage 2: Categories, cities and areas
- **property_categories**: Houses for rent, Commercial rentals, Houses for sale and Land for sale. Each has an on/off switch and a display order.
- **cities**: Umuahia and Aba, both switched on, to match the homepage.
- **areas**: the neighbourhoods already on the homepage, linked to their city.
- Everyone can see active items. Only admins can change them.

## Stage 3: WhatsApp numbers, listings and photos
- **whatsapp_contacts**: owners manage their own numbers, which must be in +234 format. **Anyone can see a number only while it's used on an approved listing.**
- **listings**: everything from the approved plan, with the five statuses.
- **Status rules**, enforced in the database so the app can't skip them:
  - Owners can move a listing from draft to pending (submit), to archived (take it down), and from archived or rejected back to draft.
  - Only an admin can set a listing to approved or rejected, or mark it as featured.
  - **No one can approve their own listing, admins included.**
  - **A listing can only be approved if the owner has an approved identity or credential check** (see Stage 4).
  - If an owner edits an approved listing, it goes back to pending.
  - A listing can only use a WhatsApp number that belongs to its owner.
  - Suspended accounts can't create or submit listings.
- **listing_images**: several photos per listing, with order and a cover photo. These live in a **private listing-photos** storage area with no public links at all. Owners can only upload into, and view, their own folder. Admins can view all. Visitors get short-lived links, and only for photos of approved listings. Once a listing is unpublished, no new links can be made, and existing links expire within minutes.

## Stage 4: Verification requests and private documents
- **verification_requests**: identity, proof of ownership, agent licence, WhatsApp number or site visit, for either a person or a listing.
- Users can submit requests and read their own. Only admins can approve or reject them. **No one can decide their own request.**
- A private **verification-documents** storage area. Only the uploader and admins can open files there. There are no public links.
- A "Verified" badge can only come from an approved check, so it can't be faked.

## Stage 5: Enquiries and reports
- **enquiries**: you must be signed in and your account must be active. You can only send them about approved listings, and not about your own. Senders see the enquiries they sent. The listing owner sees and updates enquiries on their listings. Admins see all.
- **reports**: signed-in users can report a listing or a user. Reporters see their own reports. Only admins can see all reports and resolve them.

## Stage 6: Admin history
- **moderation_actions**: written automatically whenever an admin approves or rejects a listing, decides a verification, suspends someone, changes roles or resolves a report.
- Admins can read it. **Nobody can edit or delete entries**, not even admins.

## Stage 7: Testing the access rules
- I'll keep a test script in the project and run it against the database. Each test runs as a pretend visitor, seeker, landlord or admin, and everything is undone afterwards, so no data is left behind.
- It checks at least these things:
  - Guests can't see drafts, pending listings, enquiries or documents.
  - A user can't make themselves admin or approve their own listing or verification.
  - A landlord can't approve a listing without an approved verification.
  - One user can't see another user's enquiries, reports or documents.
  - Suspended users are blocked.
- I'll then run Supabase's security checker and fix anything it flags.

## Important security decisions
- **No secret keys in the website.** Every rule above is enforced by the database itself, using the public key the site already has. Admin actions work because the database recognises the admin, not because of a master key.
- **Roles live in a separate table** from profiles, so editing a profile can never grant power.
- **Private contact details stay off public profiles.** The only number shown publicly is the WhatsApp number on an approved listing, as you chose.
- **Status rules sit in the database**, not just the app. A tampered app still can't approve listings.
- **Admins can't approve their own work.** If you're the only admin and also post listings, a second admin will need to approve them.

## Technical details
- Enums: `app_role`, `listing_status`, `price_period`, `enquiry_status`, `report_status`, `report_reason`, `verification_kind`, `verification_status`.
- Security-definer helpers with fixed `search_path`: `has_role`, `is_admin`, `is_active_user`, `owner_is_verified`. Execute is revoked from `anon` where it isn't needed.
- `handle_new_user` trigger on `auth.users` creates the profile and the seeker role.
- BEFORE triggers enforce listing and verification transitions, the self-approval ban, the verification gate, the WhatsApp ownership match, the revert-to-pending rule, and the admin-only role and suspension changes. AFTER triggers write `moderation_actions`.
- Every table gets GRANTs scoped to its policies (`anon` only on public-read tables), RLS enabled, and `updated_at` triggers.
- Storage buckets are created with the storage tool. Policies on `storage.objects` key on the first path segment being `auth.uid()`.
- Tests: `supabase/tests/rls_tests.sql`. Each test runs in BEGIN…ROLLBACK and impersonates users via `set local role` plus `request.jwt.claims`, using throwaway users that are rolled back.
- `AGENTS.md` gets a rule that business rules live in database triggers and RLS, not in client code.
