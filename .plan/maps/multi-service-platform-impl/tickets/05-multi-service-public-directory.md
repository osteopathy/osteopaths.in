---
type: task
blocked_by: [03]
undermined_by: []
assets: []
---

# Implement the multi-Service public directory and home hub

## Question

Build cross-Service directory browsing per [Define the Multi-Service Public Directory](../../multi-service-platform/tickets/05-multi-service-public-directory.md)'s revised answer:

- Redesign `/` (`src/routes/index.tsx`, today's `OsteopathyLandingPage`) into a neutral Service hub: a landing page listing every Service visible per the status rules below (name, description, slug), each linking out to that Service's own `/$service` directory. No Service is favored or privileged at the root, and the hub does not embed or preview any Service's own provider listings, filters, or pagination.
- Osteopathy loses its homepage special case: move its directory to `/osteopathy`, on identical footing with every other Service's `/$service` directory. Every Service (including osteopathy) gets its directory at `/$service`, reusing the same directory component/query shape `OsteopathyLandingPage` used today, generalized to take a Service rather than assuming osteopathy, and following the `/$service/about` route pattern from ticket 03. The bare `/$service` root is free for this directory because ticket 03 moved the authenticated shell's own workspace-overview page to `/$service/dashboard` instead of claiming the root — don't reintroduce that collision.
- Filters (`q`, `country`, `state`, `city`, pagination) stay exactly as they are today, siloed per Service — no cross-Service search, no Service selector added to any individual directory's filter bar.
- Visibility inherits ticket 01's Service status directly, for both the hub listing and each Service's own directory: `active`/`retired` Services keep a fully visible, browsable directory (and appear on the hub); a `deactivated` Service's directory, its hub listing, and every provider under it disappear from discovery entirely; a `draft` Service has no reachable directory page and doesn't appear on the hub.

## Done when

`/` renders a working Service hub listing every `active`/`retired` Service and linking to its `/$service` directory. Every Service, including osteopathy, has a working, filterable public directory at its own `/$service` URL, with no cross-Service search surface anywhere. A `deactivated` Service's directory, hub entry, and providers are all unreachable, and a `draft` Service's directory route doesn't resolve and never appears on the hub. Covered by tests for the status-based visibility matrix across both the hub and individual directories.

## Grounding notes (from codebase exploration, before implementation)

- **No overlap with ticket 03's worktree.** `directory.server.ts`, `directory.query-options.ts`, `directory.functions.ts`, and `src/routes/index.tsx` are untouched there. `landing-page.tsx` has one trivial one-line link-href change in that worktree — easy to reconcile when merging. Ticket 03 is confirmed doing the `osteopathy/index.tsx` → `$service/dashboard.tsx` rename this ticket's scope depends on.
- **`src/features/osteopathy/directory.server.ts`** has three exports, all hardcoding `OSTEOPATHY_SLUG`: `getOsteopathDirectory(filters)` (returns `{ providers, page, pageSize, total, totalPages }`; base conditions require `serviceProviderTable.status === "active"` and `visibilityType === "public"` but have **no Service-status check today** — add one), `getPublicOsteopathUsernames()` (sitemap), and `getOsteopathProfileByUsername(username)`.
- **New finding, folded into this ticket's scope:** `getOsteopathProfileByUsername` also backs the public `/$username` profile page itself (`src/routes/$username.tsx` → `publicProfileQueryOptions`), and it's hardcoded to osteopathy too. Left unfixed, a photography provider's own public profile page would 404/null forever regardless of directory or routing work — generalize this function in the same pass since it lives in the same file.
- **`OsteopathyLandingPage`** (`src/features/osteopathy/landing-page.tsx`, 254 lines) is a client component with local `useState` filters (`q`/`country`/`state`/`city`/`page`, no URL params/nuqs), geo cascading via `fetchCountries/States/Cities`, calling `useQuery(osteopathDirectoryQueryOptions(filters))`. Generalizable by parameterizing the Service used in the query call; only the marketing copy strings ("Find an osteopath", etc.) are osteopathy-specific and need fresh per-Service (or neutral) copy.
- **Schema**: `serviceTable.status` (landed by ticket 01) uses an exported `serviceStatuses` const array from `src/db/schema/service/index.ts` — reuse it directly for filtering. No existing "list active Services" query exists to reuse (the admin list in `admin/services/server.ts` returns every status); this ticket needs its own public, status-filtered query for the hub.
- **Tests**: `src/features/osteopathy/directory.server.test.ts` exists and uses a `vi.hoisted` fake-db-with-`queryIndex` mock pattern — reuse it for the generalized version's tests.
