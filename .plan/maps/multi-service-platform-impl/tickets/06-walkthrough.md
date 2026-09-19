# Ticket 06 — Manual acceptance walkthrough (photography, a second Service)

## Scope note (read first)

Per the ticket's grounding notes, this repo has **no integration/e2e test
layer** (no Playwright, no in-memory-DB harness, no PartyKit test harness —
every existing test mocks `db`/`useServerFn`). Building that harness was
explicitly ruled out of scope for this ticket. This document is the chosen
alternative: a **human-executed acceptance walkthrough** against a real
seeded dev/test database (Turso) and a running PartyKit dev server. Each
step below is a checklist item with an exact action and an exact pass/fail
outcome — this is the acceptance test, just not automated.

This walkthrough was written after tracing every step against the actual
ticket 01–05 code (not written blind) — see "Verification notes" at the
bottom for what was confirmed and the one integration gap that was found
and fixed while producing this document.

## Prerequisites

1. A dev/test database migrated to the current schema (`npm run db:generate`
   / your normal migration flow — **do not run this against a production
   database**).
2. `npm run dev` running (TanStack Start dev server, default `:3000`).
3. `npm run partykit:dev` running (PartyKit dev server) — required for step 3's
   community-room check.
4. At least one existing **admin** user (`userTable.role = "admin"`) you can
   sign in as, to use `/admin/services`.
5. `npx tsx scripts/seed-default.ts` already run at least once (osteopathy +
   default org exist), OR osteopathy already exists in your DB from earlier
   work.
6. One test User account that is **already an approved osteopathy provider**
   (onboarded via `/osteopathy/onboarding` and approved, or seeded). Call
   this user **U**. Note U's osteopathy dashboard URL
   (`/osteopathy/dashboard`) and osteopathy community room
   (`/osteopathy/community`) both work before you start, as your control.

---

## Step 1 — Admin creates and activates a second Service ("photography")

You can do this either entirely through the admin UI, or seed the Service
itself via script and finish specializations/stats/activation in the UI.
Both are documented; pick one.

### Option A — all through the UI

1. Sign in as the admin user. Visit `/admin/services`.
2. Click "New Service" (or equivalent create action). Fill in:
   - Name: `Photography`
   - Slug: `photography` (or let it auto-slugify from the name)
   - Description: any non-empty text
   - **Expected**: the Service is created in `draft` status and appears in
     the `/admin/services` list.
3. Open the new Service's detail page (`/admin/services/<id>`).
4. Under "Specializations", add at least one, e.g. key `wedding_photography`,
   label "Wedding Photography".
   - **Expected**: it appears immediately in the Specializations list on the
     same page (no full reload needed — this is a React Query mutation +
     invalidation).
5. Under "Stat definitions", add at least one, e.g. key `shoots_completed`,
   label "Shoots completed".
   - **Expected**: it appears in the Stat definitions list the same way.
6. Click "Activate".
   - **Expected**: the Service's status badge changes from `draft` to
     `active`. The audit log at the bottom of the detail page gets a new
     "activate" entry attributed to your admin account.

### Option B — seed script for creation, UI for the rest

1. From the repo root of this worktree, run (this talks to whatever
   `src/db/index.ts` is configured to point at — point your env at a
   dev/test DB before running, never production):
   ```
   npx tsx scripts/seed-second-service.ts \
     --name Photography --slug photography \
     --description "Photographers and studios offering shoots, prints, and albums." \
     --admin-email <your admin's email> \
     --specialization wedding_photography:"Wedding Photography" \
     --specialization portrait_photography:"Portrait Photography" \
     --stat shoots_completed:"Shoots completed"
   ```
   (Omit `--activate` here so you can verify the Activate button in the UI
   next, or add it to skip straight to active — your call.)
   - **Expected console output**: "Created Service "Photography" ... in
     status "draft"." followed by one "Added specialization ..." line per
     `--specialization` and one "Added stat definition ..." line per `--stat`.
2. Visit `/admin/services` as the admin — **expected**: "Photography" is
   listed, status `draft`, with 2 specializations and 1 stat definition
   already showing in its counts.
3. Open its detail page and click "Activate" — same expected outcome as
   Option A step 6.

### Either way — pass/fail for Step 1

- [ ] Photography exists with status `active`.
- [ ] At least one specialization and one stat definition exist under it.
- [ ] `/admin/services` audit log for Photography shows a `create` entry and
      an `activate` entry (and one `update` entry per specialization/stat
      added, from `writeAuditLog`/the seed script's equivalent).

**Note on propagation delay**: the app's routing layer (which URL segments
are Service slugs vs. usernames) is cached server-side for up to 30 seconds
(`src/lib/service-registry.server.ts`, `CACHE_TTL_MS`). If `/photography`
404s or falls through to the username-profile branch immediately after
creating the Service, wait 30 seconds (or restart the dev server) and retry
before treating it as a failure.

---

## Step 2 — User U applies to photography; osteopathy is unaffected

1. Sign in as U (the existing approved osteopathy provider). Visit
   `/photography/onboarding`.
   - **Expected**: the onboarding form loads (it's the same generic
     `/$service/onboarding` route osteopathy uses, now resolving `photography`
     instead) and several contact/location fields are pre-filled from U's
     osteopathy provider profile: full name, email, support phone, WhatsApp
     number, support email, place name, and address (street/city/state/
     postal code/country). This is `getOnboardingPrefill` in
     `src/features/osteopathy/onboarding.server.ts` finding U's *other*
     approved provider profile (osteopathy) and prefilling from it — it's a
     convenience only, every field stays editable, and it never shortcuts
     review.
   - **Expected**: every prefilled field is still editable; change at least
     one (e.g. description) to confirm it isn't locked.
2. Complete and submit the form.
   - **If you seeded Photography with the default `manual` review mode**
     (the default for every newly created Service — see
     `applicationReviewMode` default in `src/db/schema/service/index.ts`):
     **expected** — you land on a "pending review" state, no
     `service_provider` row exists yet for U+photography, and the
     application shows up in `/admin/services/<photography-id>` under
     Applications, status `pending`.
     - As the admin, approve it from that Applications panel.
     - **Expected**: status flips to `approved`, and only now does U get a
       `photography` provider profile.
   - **If Photography's `applicationReviewMode` is `auto_approve`**:
     **expected** — the application is immediately `approved` and a
     `photography` provider profile is created in the same request, no
     admin action needed.
3. Regardless of which path: once approved, sign in as U again (or reload
   if still signed in) and visit `/osteopathy/dashboard`.
   - **Expected**: U's osteopathy dashboard is completely unchanged —
     same profile, same offerings, same everything from before Step 2.
     (`serviceProviderTable` rows are independent per `serviceId`; nothing
     in the photography onboarding path touches osteopathy's row.)

### Pass/fail for Step 2

- [ ] Prefill populated from U's osteopathy profile, and was editable.
- [ ] Application review followed photography's actual
      `applicationReviewMode` (pending+admin-approve for `manual`,
      immediate for `auto_approve`).
- [ ] U's osteopathy profile/dashboard is untouched throughout.

---

## Step 3 — U reaches `/photography/dashboard` and its community room

1. As U, visit `/photography/dashboard`.
   - **Expected**: loads U's photography workspace (not osteopathy's) —
     this is `requireOsteopathyProvider` in
     `src/features/provider-app/provider-access.server.ts` resolving the
     `photography` slug to its own `serviceTable` row and then U's
     `serviceProviderTable` row scoped to `serviceId + userId`, independent
     of osteopathy's.
2. Visit `/photography/community`.
   - **Expected**: U is already an `active` member of photography's
     community room — `createServiceProviderProfile` in
     `src/features/osteopathy/onboarding.server.ts` auto-inserts a
     `serviceCommunityMembershipTable` row (`status: "active"`) in the same
     transaction as the provider profile, for both onboarding paths
     (auto-approve and admin-approval). Post a test message; **expected**:
     it appears in real time (PartyKit relay must be running — see
     Prerequisites) and is visible on a second browser/tab signed in as U.
3. Visit `/osteopathy/community` again as U.
   - **Expected**: U's osteopathy community membership/history is
     unaffected — a different room entirely, scoped by
     `serviceCommunityMembershipTable.serviceId`, not shared with
     photography's.

### Pass/fail for Step 3

- [ ] `/photography/dashboard` shows photography data, `/osteopathy/dashboard`
      still shows osteopathy data, for the same signed-in U.
- [ ] U can read/post in photography's community room (PartyKit relay live).
- [ ] Osteopathy's community room/membership for U is unaffected.

---

## Step 4 — Directories and the hub

1. Sign out (or open a private window) and visit `/photography` (no auth).
   - **Expected**: photography's public directory renders, listing U's
     photography provider profile (assuming `visibilityType: "public"`,
     which onboarding sets by default). Try a filter (city/state/country/
     search `q`) — **expected**: filters only affect this directory's
     results, scoped to `serviceSlug: "photography"` in
     `getOsteopathDirectory` (`src/features/osteopathy/directory.server.ts`).
2. Visit `/osteopathy`.
   - **Expected**: osteopathy's directory is unchanged — U's osteopathy
     profile (and every other osteopathy provider) still lists exactly as
     before Step 1–3; photography providers never appear here (same query,
     different `serviceSlug`).
3. Visit `/` (the hub).
   - **Expected**: both "Osteopathy" and "Photography" are listed (both
     `active` — see `getVisibleServices` in
     `src/features/services/directory.server.ts`, which shows every
     `active`/`retired` Service), each linking to its own `/osteopathy` or
     `/photography` directory.

### Pass/fail for Step 4

- [ ] `/photography` shows U (and only photography providers), with working
      siloed filters.
- [ ] `/osteopathy` is unaffected — same providers as before.
- [ ] `/` lists both Services, each linking correctly.

---

## Step 5 — Admin retires, then deactivates photography

1. As admin, visit `/admin/services/<photography-id>`. Click "Retire",
   supply a reason (required — `requiresReason("retire")` is `true`).
   - **Expected**: status becomes `retired`.
2. As an anonymous/new user, visit `/photography/onboarding` and submit a
   complete application (the form itself still renders — that's fine).
   - **Expected**: the submission is rejected server-side with "Photography
     is not currently accepting new applications." and no application row
     or provider profile is created. This check
     (`service.status !== "active"` in `submitOnboardingApplication`,
     `src/features/osteopathy/onboarding.server.ts`) was **a real
     integration gap found and fixed while producing this walkthrough** —
     see "Verification notes" below. Before the fix, retiring or
     deactivating a Service had no effect on new onboarding submissions at
     all.
3. Visit `/photography` (public directory) again.
   - **Expected**: still fully visible — `retired` is in
     `DIRECTORY_VISIBLE_SERVICE_STATUSES` (`["active", "retired"]`), so
     existing providers (U) stay discoverable. This is intentional: retiring
     only blocks *new* onboarding, not existing visibility.
4. As U, visit `/photography/dashboard` and `/photography/community` again.
   - **Expected**: both still work exactly as in Step 3 — `retired` isn't
     even checked by `requireOsteopathyProvider` (it matches on slug
     existence only, never status).
5. Back as admin, click "Deactivate" on photography, supply a reason.
   - **Expected**: status becomes `deactivated`. Because of the cascade in
     `transitionServiceStatus` (`src/features/admin/services/server.ts`,
     the `data.action === "deactivate"` branch), every `public` provider
     under photography (including U's) is flipped to `visibilityType:
     "unlisted"` in the same transaction.
6. Visit `/photography` (public directory, signed out).
   - **Expected**: the directory itself is gone —
     `ServiceDirectoryUnavailable` renders ("This directory isn't available")
     because `deactivated` is not in `DIRECTORY_VISIBLE_SERVICE_STATUSES`.
7. Visit `/` (the hub).
   - **Expected**: photography no longer appears (only osteopathy does) —
     `getVisibleServices` filters to `active`/`retired` only.
8. As U, visit `/photography/dashboard` and `/photography/community` one
   more time.
   - **Expected**: **both still work** — same reasoning as step 4 above,
     `requireOsteopathyProvider` and the community-room authorization
     (`requireOsteopathyProvider` inside
     `src/features/service-community/server.ts`) both match on slug
     existence, never Service status. U's dashboard/community access must
     survive deactivation even though public discovery is gone.
9. As U, visit `/osteopathy/dashboard` and `/osteopathy/community`.
   - **Expected**: fully unaffected throughout this entire step — osteopathy
     was never touched by any of photography's transitions.

### Pass/fail for Step 5

- [ ] Retire: blocks new onboarding, directory/dashboard/community all still
      work for the existing provider.
- [ ] Deactivate: directory and hub listing disappear; U's dashboard and
      community room access both still work.
- [ ] Osteopathy (Service, directory, U's dashboard/community) unaffected
      throughout.

---

## Verification notes (from tracing the actual code, not assumed)

Done as part of producing this walkthrough, per the ticket's "any
integration gap found is fixed here, not deferred":

1. **Admin chain (create → specializations/stats → activate)**: confirmed
   correct in `src/features/admin/services/server.ts` — `createService`
   inserts `organization` + `organizationTeam` + `serviceTable` (status
   `draft`) transactionally with an audit row;
   `addServiceSpecialization`/`addServiceStatDefinition` each insert +
   audit-log in their own transaction, keyed by `serviceId`;
   `transitionServiceStatus("activate", ...)` uses `resolveTransition`
   (`lifecycle.ts`) to validate `draft -> active` and audits it as
   `"activate"`. No gap found.

2. **Onboarding on a brand-new Service slug**: traced
   `src/features/osteopathy/onboarding.server.ts` end to end —
   `resolveService`/`getOnboardingPrefill`/`submitOnboardingApplication` all
   resolve purely by `serviceSlug` -> `serviceTable` row, with no
   osteopathy-specific branching in the query/validation path, and
   `applicationReviewMode` branches correctly between `manual` (queues a
   `pending` application) and `auto_approve` (creates the provider profile
   immediately). **A real gap was found and fixed here**: the private helper
   `assignUserToOsteopathyTeam` (called by `createServiceProviderProfile`,
   shared by both the auto-approve and admin-approval paths) looked up the
   Service's organization team by `name === "Osteopathy"` — a hardcoded
   literal — instead of by `organizationId` alone. Every Service other than
   osteopathy gets a team named after itself (e.g. "Photography", per
   `createService`), so onboarding into any second Service would have
   thrown `"Osteopathy team is not configured."` on every single
   application, auto-approve or manual. Fixed by renaming the helper to
   `assignUserToServiceTeam` and querying by `organizationId` only (each
   Service's organization has exactly one team, provisioned once at Service
   creation, so this is safe and correct). See
   `src/features/osteopathy/onboarding.server.ts` around the renamed
   function for the full explanation left in a code comment. No test in
   tickets 01–05 caught this because every onboarding test mocks
   `organizationTeamTable.findFirst` to return a fixed row regardless of the
   `where` clause passed in.

   **A second, related gap was found and fixed** while tracing this same
   path for Step 5 of the walkthrough (retire/deactivate closing
   onboarding): `submitOnboardingApplication` called `resolveService`,
   which only checks that the slug exists — it never checked
   `service.status`. So a `retired` or `deactivated` Service (or even a
   `draft` one that was never activated) kept silently accepting brand-new
   onboarding applications and creating provider profiles for them, directly
   contradicting the ticket's acceptance criterion ("onboarding closes").
   Fixed by adding an explicit `service.status !== "active"` guard at the
   top of `submitOnboardingApplication`, before any writes. Existing-provider
   read paths (`getOnboardingPrefill`, `getOnboardingStatus`) are
   deliberately left unguarded — an already-onboarded provider must still be
   able to check their own application's status regardless of the Service's
   current lifecycle state.

3. **`/photography/dashboard` independent of `/osteopathy/dashboard`**:
   confirmed via `requireOsteopathyProvider`
   (`src/features/provider-app/provider-access.server.ts`), which resolves
   `serviceSlug -> serviceTable` then looks up
   `serviceProviderTable` filtered by `and(userId, serviceId)` — two
   different `serviceId`s for the same `userId` are two independent rows,
   and the `$service` route param (`src/routes/$service.tsx`,
   `src/routes/$service/dashboard.tsx` via
   `useProviderServiceParam`) threads the slug through per-request, not a
   global. No gap found.

4. **Community-room membership independent per Service**: confirmed in
   `src/features/service-community/server.ts` — every membership/message
   query (`getMembership`, `requireReadableMembership`, `fetchMessages`,
   `insertMessage`) filters by `and(serviceId, userId)` or `serviceId`
   alone, never `userId` alone. A User who is a provider in both Services
   gets two independent `serviceCommunityMembershipTable` rows. No gap
   found.

5. **Directories and hub each independently correct**: confirmed in
   `src/features/osteopathy/directory.server.ts`
   (`getOsteopathDirectory`/`getOsteopathProfileByUsername`, both filtered
   by `serviceTable.slug`/`serviceId` plus the `DIRECTORY_VISIBLE_SERVICE_STATUSES`
   status gate) and `src/features/services/directory.server.ts`
   (`getVisibleServices`/`getVisibleServiceBySlug`, same status gate,
   `HUB_VISIBLE_SERVICE_STATUSES`). No gap found.

6. **Retire → deactivate cascade leaves dashboard/community access intact**:
   this is the one place all of tickets 01/03/05 have to agree, and they
   do: `transitionServiceStatus`'s status write never touches
   `serviceProviderTable` except on `deactivate` (where it only flips
   `visibilityType` from `public` to `unlisted`, never touches `status`);
   `requireOsteopathyProvider` (ticket 03, reused by ticket 04's community
   auth) matches on slug existence via `serviceTable.findFirst({ where: eq(slug) })`
   with **no** status filter at all — the code comment at the top of that
   file states this explicitly: "this matches on slug existence alone,
   regardless of the Service's `status`... Only public/directory discovery
   is filtered by `status`, never this authorization chokepoint"; and the
   directory/hub status gates (ticket 05) are the only place `status` is
   checked for visibility. No gap found — the three tickets' status
   semantics are consistent by design and by code, confirmed by reading all
   three call sites side by side.

## Files touched producing this walkthrough

- `src/features/osteopathy/onboarding.server.ts` — fixed the
  `assignUserToOsteopathyTeam` -> `assignUserToServiceTeam` gap (point 2
  above).
- `scripts/seed-second-service.ts` — new, parameterized script for standing
  up any second Service for this walkthrough (see its own header comment
  for full usage).
- This document.
