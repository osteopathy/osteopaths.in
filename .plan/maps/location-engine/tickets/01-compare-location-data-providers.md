---
type: research
blocked_by: []
claimed_by:
---
# Compare candidate location-data providers

## Question

Today's `src/lib/geo.ts` calls the free, unauthenticated `countriesnow.space`
API for country/state/city name strings. The destination requires a more
reliable replacement, with a paid SaaS explicitly acceptable, that can also
provide geocoded coordinates (lat/lng) for a street address.

Compare candidate providers (at minimum: Google Maps Platform
Places/Geocoding API, Mapbox, HERE, LocationIQ; add others found to be
relevant) on:

- **Reliability**: published uptime/SLA, rate limits on relevant tiers.
- **Coverage**: quality and completeness of country/state/city data and
  geocoding, with explicit attention to India (the platform's current
  default country) alongside global coverage.
- **Cost**: pricing model and rough monthly cost at the platform's current
  scale (single-vertical, low volume) and how it scales.
- **Data shape**: whether it exposes stable canonical codes (ISO 3166
  country/subdivision codes or provider-specific place IDs) alongside names,
  and whether autocomplete/address-search is offered as a single call versus
  separate country/state/city lookups.
- **ToS constraints**: any restriction on caching or persistently storing
  returned location data (some mapping providers restrict this).

## Done when

A written comparison exists (as an asset linked from this ticket) covering
the dimensions above for each candidate, with enough detail for the next
ticket (Pick the provider and canonical storage shape) to make a decision
without redoing this research.

## Answer

Full comparison (Google Maps Platform, Mapbox, HERE, LocationIQ, plus OpenCage as an
extra candidate found during research) is written up in
[`assets/provider-comparison.md`](../assets/provider-comparison.md), with a per-provider
breakdown, an at-a-glance table, and a synthesis section.

**Synthesis:**

- **ToS/caching is the decisive constraint**, not raw data quality or price — this project
  needs to persistently store canonical codes + coordinates, and providers differ sharply
  here. **LocationIQ** allows storing response data "forever" on every plan (no restriction).
  **Mapbox** permits permanent storage only via its higher-priced `permanent=true` geocoding
  mode. **Google Maps Platform** restricts caching heavily — only `place_id` may be stored
  indefinitely, other fields (including coordinates) are capped around 30 days under standard
  terms. **HERE**'s standard terms are the most restrictive of all: a 30-day cache cap and an
  explicit ban on "building a repository of location assets," pushing persistent storage into
  Enterprise-contract territory.
- **Reliability**: Google is the only candidate with a published formal uptime SLA (99.9%).
  Mapbox, HERE, and LocationIQ all disclaim uninterrupted service with no published SLA %.
- **Coverage (India + global)**: no provider publishes a strong India-specific coverage
  guarantee. Google likely has the deepest underlying India dataset but its Address
  Validation API is still in preview for India. LocationIQ/OpenCage inherit OpenStreetMap
  data — strong in metros, thinner in smaller towns/rural areas. HERE's own docs flag
  landmark-based/no-street-number Indian addresses as an industry-wide weak spot.
- **Data shape**: Mapbox, HERE, LocationIQ, and OpenCage all return full address +
  coordinates in a single call. Google's Autocomplete requires a second Details/Geocoding
  call, mirroring today's multi-call countriesnow.space pattern. OpenCage has the most
  complete first-party ISO 3166-1/3166-2 code-derivation docs; Google exposes ISO 3166-1
  alpha-2 country codes but no state-level ISO codes; HERE uses ISO 3166-1 **alpha-3**
  (inconsistent with the alpha-2 convention everyone else uses).
- **Cost** at low-to-moderate scale: Mapbox has a generous free tier (100k/month) then
  scales cheaply; LocationIQ starts at $49/month (5,000 req/day); Google is SKU-based
  ($5–$40/1,000 req) with small per-SKU free allowances; HERE pricing is the least clearly
  confirmed from primary sources.

**Strongest overall / standout risk**: **Mapbox** (Permanent mode) and **LocationIQ** are the
strongest realistic fits among the four required candidates specifically because their ToS
unambiguously permits the persistent storage this project's architecture requires. Google has
the best data quality and the only formal SLA, but its caching restrictions are in direct
tension with storing codes/coordinates in the Practice-location table and would need careful
scoping (e.g. treat `place_id` as the durable key, coordinates as a refreshed cache) or an
Enterprise agreement. **HERE's standard terms are the weakest fit and the biggest blocker
risk** for this project's storage model. Note: HERE's ToS/pricing claims in the asset are
partly sourced from secondary aggregation (HERE's official ToS URL redirected to a marketing
page during research) and should be directly re-verified against here.com before final
selection. Regardless of provider chosen, validate against real Indian practice addresses
(including Tier-2/3 cities) before committing — no vendor publishes a quantified India
guarantee.
