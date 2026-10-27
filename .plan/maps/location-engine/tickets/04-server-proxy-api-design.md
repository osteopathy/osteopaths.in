---
type: grilling
blocked_by: [02]
claimed_by:
---
# Design the server-side proxy API

## Question

The destination moves location lookups server-side, so the provider's key
never reaches the browser. Given the provider and storage shape picked in
Pick the provider and canonical storage shape, decide the shape of the
platform's own server-side API that the four consumer forms (and any future
Service) call instead of hitting the provider directly:

- What endpoints/functions does the backend expose (e.g. country list, state
  list for a country, city list for a state, address-autocomplete/geocode),
  and do they map 1:1 onto today's `fetchCountries`/`fetchStates`/`fetchCities`
  or change shape because of the UX decision in Prototype the address-entry UX?
- Caching strategy — country/state/city reference data changes rarely; is it
  cached in the backend, and for how long, versus geocoding results which are
  address-specific?
- Rate-limiting/error-handling expectations now that a paid provider with its
  own limits sits behind the proxy.
- Where this module lives in the codebase (replacing `src/lib/geo.ts`) so
  it's clearly the one shared primitive every Service's forms import.

## Done when

The server-side API surface, its caching strategy, and its home in the
codebase are decided clearly enough to hand to an implementation map.

## Answer
