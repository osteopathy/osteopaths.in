---
type: grilling
blocked_by: [01]
claimed_by: location-engine-wayfinder-session
---
# Pick the provider and canonical storage shape

## Question

Given the comparison in Compare candidate location-data providers, pick the
provider the location engine will use, and decide the canonical storage
shape on Practice location (and any shared "location reference data" the
engine serves platform-wide):

- Which provider is selected, and why (weighing reliability, cost, India
  coverage, and ToS constraints from the research).
- Do we store ISO 3166 country/subdivision codes, provider-specific place
  IDs, or both, alongside the human-readable names currently stored?
- What replaces the free-text `country`/`state`/`city` columns on
  `serviceProviderPracticeLocationTable` — new columns, a reference to a
  shared lookup table, or something else?
- Do we add `latitude`/`longitude` columns to Practice location, and does
  that retire the manually-pasted `googleMapLink` field (grilled destination
  says geocoding replaces it)?
- Is the shared "location reference data" (canonical country/state/city
  catalog) scoped to be reused by every future Service, and if so, does it
  live independent of any single Service's schema?

## Done when

The provider, the canonical data shape (columns/tables, codes vs names vs
both), and the fate of `googleMapLink` are all decided and written up here
clearly enough for the API-design and migration tickets to build on.

## Answer

- **Provider**: Mapbox, using its `permanent=true` geocoding mode for
  persistent-storage rights (the decisive factor from the research). Accepted
  trade-off: no formal SLA, and the permanent mode costs more than Mapbox's
  default tier.
- **Canonical identifiers**: ISO 3166-1 (country) and ISO 3166-2 (state/
  subdivision) codes, stored alongside the human-readable names. Chosen over
  Mapbox's own feature ids to stay provider-independent — if the provider is
  ever swapped later, the codes still hold.
- **Storage shape**: platform-wide shared lookup tables for country/state/
  city reference data (seeded from ISO 3166 lists for country/state — those
  are static, enumerable standards). Practice location references rows by
  id/foreign key instead of duplicating free-text strings. This reference
  data is explicitly a **platform-wide shared primitive**, independent of
  any single Service's schema, so every current and future Service queries
  the same canonical source.
- **Coordinates & map link**: add `latitude`/`longitude` columns to Practice
  location, captured via Mapbox geocoding. The manually-pasted `googleMapLink`
  field is **retired entirely** — the map link/embed is derived from the
  stored coordinates going forward.

**Cost model, made explicit (amended after re-grilling on cost concerns)**:
the country and state reference tables are seeded once from the static ISO
3166 lists and served entirely from our own database — **zero Mapbox calls,
zero ongoing cost**, for every country/state dropdown interaction. Mapbox is
only called for (a) city search/autocomplete as the user types, and (b) the
one `permanent=true` geocode per practice location once an address is
confirmed. This is a deliberate in-house/paid-API hybrid, not a full
self-hosted-geocoding alternative (which was considered and rejected in
favor of this hybrid — see below).

**Estimated cost at current scale**: at 50–500 onboardings/month (rare
location edits thereafter), assuming ~5 debounced city-search calls plus 1
permanent geocode per onboarding, total Mapbox usage is roughly 300–3,000
requests/month. At Mapbox's ~$0.75/1,000 (temporary search) and $5.00/1,000
(permanent geocode) rates, that's on the order of **$1–5/month** — well
under LocationIQ's cheapest flat plan ($49/month regardless of usage) at
this volume. Not independently confirmed whether Mapbox's 100k/month free
tier extends to Permanent-mode calls; re-verify before finalizing, but the
number stays negligible either way at this scale.

**Self-hosted geocoding (e.g. Nominatim/OSM) was considered and rejected**:
it would remove per-request billing entirely, but shifts cost to
infrastructure the team would own (running/updating the OSM data container,
disk/CPU capacity) for a workload cheap enough in absolute dollar terms
that the ops burden isn't justified at current scale. Revisit if volume
grows enough that Mapbox's per-request cost becomes material.

**Open nuance for Design the server-side proxy API (ticket 04)**: unlike
`countriesnow.space`, Mapbox has no bulk "list all cities in this state"
enumeration endpoint — it's a search/geocode API, not a static hierarchical
database. Country and state are still cleanly pre-seedable from the static
ISO 3166 lists, but the **city** reference table likely can't be
exhaustively pre-seeded the same way; ticket 04 needs to decide how city
rows get populated (e.g. lazily, the first time a city is resolved through
Mapbox search) and how that interacts with the platform-wide reference-data
shape decided here.
