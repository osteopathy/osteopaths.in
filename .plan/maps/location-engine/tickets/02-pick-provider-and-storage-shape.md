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
