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
