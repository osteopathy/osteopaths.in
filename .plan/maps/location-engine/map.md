# Location Engine

## Destination

A buildable spec for a platform-wide **location engine**: a server-side-proxied
module, backed by a reliable provider (a paid SaaS is acceptable), that stores
canonical country/state/city plus geocoded coordinates on Practice location —
replacing today's free-text fields and the manually-pasted `googleMapLink` —
and is reused by every future Service, not just today's osteopathy vertical.
The spec must also decide a migration approach for existing free-text location
data (execution of that migration is a separate implementation map).

## Notes

Single-context repo; domain glossary is `CONTEXT.md` at the repo root. Consult
`docs/agents/frontend-development.md` and `docs/styleguide.md` when a ticket
touches the consumer forms.

Current implementation (what's being replaced):
- `src/lib/geo.ts` — the sole client today. Calls the free, unauthenticated
  `countriesnow.space` API directly from the browser; returns plain name
  strings (no ISO codes, no ids, no lat/lng); no caching or retries.
- `src/db/schema/service/provider/location.ts` — `serviceProviderPracticeLocationTable`
  stores `country`/`state`/`city` as free text (country defaults to `"India"`),
  plus a manually-pasted `googleMapLink`. No postal-code validation, no coordinates.
- Consumers (all import `fetchCountries`/`fetchStates`/`fetchCities` from `#/lib/geo`):
  `src/features/osteopathy/onboarding.form.ts` (+`onboarding.server.ts`),
  `src/features/osteopathy/landing-page.tsx`,
  `src/features/provider-app/locations/{form.ts,editor.tsx,server.ts,types.ts}`,
  `src/features/provider-app/profile-settings/form.ts`.
- No existing ADR or doc covers this API or a "location engine" abstraction.

Grilled priorities (most → least important): uptime/trust of the data source,
then canonical data integrity (codes over free-text names) for cross-Service
filtering/analytics, then richer data (geocoding/coordinates). A paid SaaS
provider is acceptable. Lookups move server-side (provider key never reaches
the browser). Distance-based directory search is explicitly **not** built in
this effort — only the coordinates get captured, to enable it later.

This map is plan-only (default wayfinder behavior): it produces a spec and
the decisions behind it, not an implementation.

## Decisions so far

- [Compare candidate location-data providers](tickets/01-compare-location-data-providers.md): Mapbox (Permanent mode) and LocationIQ are the strongest fits on storage-friendly ToS; Google has the best data/SLA but restrictive caching terms; HERE's standard terms are the weakest fit (biggest storage-ToS risk).
- [Pick the provider and canonical storage shape](tickets/02-pick-provider-and-storage-shape.md): Mapbox (permanent mode) for city search + geocoding only; country/state served free from static ISO-seeded in-house reference tables; add lat/lng and retire `googleMapLink` entirely. Estimated cost at current scale (~50–500 onboardings/month): ~$1–5/month.

## Not yet specified

- Distance-based / "near me" directory search using the captured coordinates
  — deferred by design, but the shape of that future search (radius filter?
  sort order? which directory pages?) isn't sketched yet.
- Whether the multi-service platform effort surfaces any per-Service
  country/coverage constraints on the location engine (e.g. a Service only
  operating in certain countries) — unclear until that effort progresses
  further.
- Exact rollout order/detail for migrating the four consumer forms once the
  provider, storage shape, and UX are decided — sharpens once those tickets
  resolve.

## Out of scope

_(none yet)_
