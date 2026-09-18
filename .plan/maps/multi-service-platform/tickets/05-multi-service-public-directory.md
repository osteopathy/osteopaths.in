---
type: grilling
blocked_by: [03]
undermined_by: []
assets: []
---

# Define the Multi-Service Public Directory

## Question

How do clients discover and browse Service providers once more than one Service exists, given the existing osteopath directory (`src/features/osteopathy/directory.*`, `OsteopathDirectoryFilters`/`OsteopathDirectoryResponse`) is hardcoded to a single Service, and this map's destination requires that "people get to reach out to those providers" work across every active Service — not just osteopathy?

Ground this in ticket 03's routing decision (the directory's URL lives within whatever Service-aware route shape that ticket settles) and in the existing filter shape (`q`, `country`, `state`, `city`, pagination):

- Is there one directory with a Service filter/selector (client picks or is shown a Service, then browses within it, closest to today's UX), or a landing page per Service (`/photography` as its own directory entry point, mirroring `/osteopathy` today), or a single cross-Service directory that lets a client search across every Service at once?
- Does the home page / top-level navigation need to expose the list of active Services at all, or is a Service's directory only reachable by direct/shared link until product decides otherwise (ties to the "Not yet specified" brand/marketing item, but the directory's existence and URL shape is a platform-mechanics decision this ticket owns)?

Decide: the directory's information architecture across Services; whether filters (`country`/`state`/`city`) stay per-Service or need a Service dimension added; and how an inactive/retired Service (per ticket 01) affects directory visibility.

## Done when

The directory's cross-Service information architecture and URL shape are explicit enough to build, and it's clear how a Service's active/retired state (ticket 01) affects what clients can browse.

## Answer

**Correction to this ticket's premise:** the directory isn't nested under `/osteopathy` today — `src/routes/index.tsx` (the site's literal homepage `/`) is `OsteopathyLandingPage`, which renders the directory (`osteopathyDirectoryQueryOptions`) directly. `/osteopathy/index.tsx` is a different thing entirely: the authenticated provider's own workspace overview. Ticket 03's routing decision never touched `/`, so it's untouched by that migration and this ticket owns it standalone.

**Revision — home page redesigned as a neutral Service hub, osteopathy loses its special case.** This supersedes the original "home page stays the osteopathy directory" call below. `/` no longer defaults to osteopathy or any single Service. It's redesigned into a brand-agnostic Service hub: a landing page listing every Service visible per the status rules below (name, description, slug), each entry linking out to that Service's own `/$service` directory. Osteopathy gets its own directory at `/osteopathy`, on identical footing with `/photography` and every other Service — no Service is favored or privileged at the root. The hub page is new UI, not a variant of the directory component; it lists and links to Services, it does not embed or preview any Service's own provider listings, filters, or pagination. The mechanical decision that `/` exposes the list of active Services is settled here; the hub's copy/branding/marketing content stays out of scope per this map's Notes.

**Filters stay siloed, no Service dimension added.** Every Service's directory — including osteopathy's, now at `/osteopathy` rather than `/` — keeps exactly today's `country`/`state`/`city`/pagination filter shape, scoped to that one Service only, all reached through the identical `/$service` route shape. There's no cross-Service search and no Service selector added to any individual directory's filter bar — finding a different Service's directory means going through the hub at `/` or navigating directly to its own `/$service` URL.

<details>
<summary>Original call (superseded by the revision above)</summary>

**Home page stays the osteopathy directory.** `/` continues to default to osteopathy specifically — no neutral "pick a Service" hub, consistent with the earlier call that brand/marketing positioning (osteopathy-primary vs. vertical-agnostic) is out of scope for this map. Every other Service gets its own directory page at `/$service` (e.g. `/photography`), mirroring the `/$service/about` public-entry-page pattern ticket 03 already established, and reusing the same directory component/query shape `OsteopathyLandingPage` uses today, generalized to take a Service rather than assuming osteopathy.

**Filters stay siloed, no Service dimension added.** Each Service's directory (`/` for osteopathy, `/$service` for others) keeps exactly today's `country`/`state`/`city`/pagination filter shape, scoped to that one Service only. There's no cross-Service search and no Service selector added to the filter bar — finding a different Service's directory means navigating to its own `/$service` URL.

</details>

**Visibility by Service status inherits ticket 01 directly, not re-decided here:** an `active` or `retired` Service's directory stays fully visible and browsable (retiring only blocks *new* onboarding, per ticket 01); a `deactivated` Service's directory — and every provider under it — disappears from client-facing discovery entirely, cascading exactly as ticket 01 specified. A `draft` Service has no directory page reachable at all, since it isn't `active` yet.
