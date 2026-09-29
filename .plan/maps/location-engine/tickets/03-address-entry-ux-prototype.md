---
type: prototype
blocked_by: [01, 07]
claimed_by:
---
# Prototype the address-entry UX

## Question

Today's four consumer forms (provider onboarding, landing page, practice
location editor, profile settings) use cascading country → state → city
`native-select` dropdowns. Most geocoding-capable providers are built around
a single address-autocomplete field that returns a structured address plus
coordinates in one call.

Build a rough, concrete prototype of both approaches — the existing cascading
dropdowns wired to a candidate provider, and a single autocomplete field —
so the user can react to how each actually behaves (latency, how corrections
work, how it looks on the practice-location editor) rather than deciding in
the abstract. Use the provider(s) that came out ahead in Compare candidate
location-data providers.

## Done when

Both prototypes exist (linked as assets from this ticket) and the user has
picked one address-entry UX to carry into the spec, with the reasoning
recorded.

## Answer
