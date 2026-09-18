---
type: grilling
blocked_by: []
undermined_by: []
assets: []
---

# Define the Dynamic Service Routing and Migration Contract

## Question

**Settled by ticket 01, not open here:** public provider profiles stay addressed at the URL root by username (`/$username`, e.g. `/janedoe`) — they already are today (`src/routes/$username.tsx`, `isPublicProfileRoute` treats any single top-level segment as a public profile route). Ticket 01 also settled a Service's `slug` as **immutable** once created, so it can never be renamed out from under any URL built from it. Public profile URLs need **no structural change** here. This ticket's scope is the **authenticated provider-app shell** and the **public provider-facing entry pages**, both of which really are nested under `/osteopathy` today.

How do the provider app's ~25 routes under `src/routes/osteopathy/**` (onboarding, dashboard, appointments, clients, payments, offerings, availability, etc. — all gated by `src/routes/osteopathy.tsx`), plus the three public entry pages in `PUBLIC_PROVIDER_ENTRY_PATHS` (`/osteopathy/about`, `/osteopathy/onboarding`, `/osteopathy/onboarding-status`), become Service-parameterized (e.g. `/$service/...`)? And what happens to every already-indexed or bookmarked `/osteopathy/...` link once a second Service exists?

Ground this in what already exists:

- `serviceTable.slug` is already the URL-safe identifier ("osteopathy" today, editable per ticket 01) — decide how it's used in the route tree.
- `src/lib/provider-access.ts` hardcodes `isProviderRoutePath`, `isPublicProviderEntryPath`, and `shouldRequireProviderSession` against the literal `/osteopathy` segment; these need to generalize to any Service's slug.
- `OSTEOPATHY_SLUG` and `resolveServiceId()` in `src/features/osteopathy/onboarding.server.ts` resolve a single hardcoded Service; this generalizes to "the Service named by the current route segment."

Decide: the exact new URL shape for the provider-app shell and its three public entry pages (does `/osteopathy/*` become `/$service/*` verbatim?); whether existing `/osteopathy/*` paths permanently redirect to their new form, remain a working alias indefinitely, or are hard-cutover with an announced migration window; SEO handling for the three currently-indexed public entry pages (redirect status code, sitemap/robots updates, canonical tags); and how `provider-access.ts`'s path-matching logic generalizes without silently widening or narrowing what counts as a "provider route" for auth purposes.

## Done when

The new route shape for the provider-app shell and its public entry pages, the redirect/alias strategy for every existing `/osteopathy/*` link, and the generalized `provider-access.ts` contract are explicit enough to implement without breaking a currently-live link, and it's clear whether this is a hard cutover or a coexistence period.

## Answer

**Route shape.** `/osteopathy/*` becomes `/$service/*` verbatim — every route file under `src/routes/osteopathy/**` moves to the equivalent path under a dynamic `$service` segment, keeping today's exact shape (e.g. `/osteopathy/appointments` → `/$service/appointments`). The three public entry pages move the same way (`/osteopathy/about` → `/$service/about`, etc.).

**Addendum — one exception to "verbatim," forced by ticket 05's later revision.** Ticket 05 was revised after this ticket closed: `/$service` bare-root is no longer available to the shell, because it's now that Service's public directory page (ticket 05's redesigned home hub moved the directory off `/` and onto `/$service` for every Service, osteopathy included). `src/routes/osteopathy/index.tsx` — the authenticated provider's own workspace overview — cannot also claim the bare `/$service` path once that's taken. It moves to `/$service/dashboard` instead (`src/routes/$service/dashboard.tsx`), the one file in the tree that does **not** move verbatim. Every other file under `src/routes/osteopathy/**` is unaffected and still moves 1:1. This preserves the original separation this ticket relied on (bare root is always public, every authenticated shell page lives under a sub-path) now that osteopathy's directory sits at `/osteopathy` instead of `/`.

**Cutover.** Hard cutover, no redirects. Every existing `/osteopathy/*` link (including the three indexed public entry pages) 404s once this ships; there is no redirect layer to build or maintain, for this migration or afterward — slug immutability (ticket 01) means this is also the *only* time such a cutover can ever happen, since no Service's route segment can change again once live. Before cutover, remove `/osteopathy/about`, `/osteopathy/onboarding`, and `/osteopathy/onboarding-status` from any sitemap and let them fall out of search indexes naturally — no canonical-tag or redirect-status-code work is needed since nothing forwards.

**Slug/username collision — closed at the source, both directions**, extending ticket 01's Service creation validation and the existing username-availability check:

- Ticket 01's Service creation form now also rejects a `slug` that collides with any existing `serviceProviderTable.username` (in addition to colliding with another Service's slug, which it already checked).
- Username registration/editing (onboarding and profile settings) rejects any value matching an existing **or reserved** Service slug — "reserved" meaning every slug ever assigned to a Service, including `retired`/`deactivated` ones, so a shut-down Service's slug can never be squatted as a username and later collide if the Service is reactivated.

**`provider-access.ts` generalization.** `isProviderRoutePath`, `isPublicProviderEntryPath`, and `shouldRequireProviderSession` stop matching the literal `/osteopathy` string and instead extract the first path segment and check it against the set of **every Service slug that exists**, regardless of `status` — not just `active` ones. This matters because a `retired` or `deactivated` Service (ticket 01) still has real, already-approved providers who need to keep reaching their own dashboard; only public/directory *discovery* is affected by a Service's status, never an existing provider's own authenticated access to it. `OSTEOPATHY_SLUG` and `resolveServiceId()` in `onboarding.server.ts` are replaced by resolving the Service from the current route's `$service` param instead of a hardcoded constant.
