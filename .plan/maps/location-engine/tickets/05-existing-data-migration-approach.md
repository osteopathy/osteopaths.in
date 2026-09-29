---
type: grilling
blocked_by: [02]
claimed_by:
---
# Decide the existing-data migration approach

## Question

Existing `serviceProviderPracticeLocationTable` rows (and any address data
captured during onboarding/profile settings) hold free-text
`country`/`state`/`city` values, defaulting to `"India"`, plus a manually
pasted `googleMapLink`. Given the canonical shape picked in Pick the provider
and storage shape, decide how existing rows get from the old shape to the
new one:

- Best-effort automatic reconciliation (e.g. re-geocode the existing street
  address via the new provider to backfill codes and coordinates) versus
  requiring providers to re-enter/confirm their address versus a one-time
  admin-run batch job.
- How to handle rows where automatic reconciliation fails or is ambiguous
  (no confident provider match).
- Whether `googleMapLink` values are discarded once coordinates are
  backfilled, or kept as a fallback until confirmed.
- Whether this decision only covers Practice location, or other tables that
  reuse the same free-text country/state/city fields.

This ticket decides the approach only; running the migration is a separate
implementation effort.

## Done when

The migration approach, its failure-handling, and `googleMapLink`'s fate are
decided and written up clearly enough for an implementation map to execute
against.

## Answer
