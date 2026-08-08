---
type: grilling
blocked_by: []
---
# Define the Page-View Measurement and Data Boundary

## Question

Where and how should public profile page views be recorded, attributed to a service provider, deduplicated or aggregated, retained, and exposed to the provider analytics query without leaking visitor identity?

## Done when

The page-view measurement seam, ownership boundary, aggregation/privacy rules, and migration behavior for providers with no historical data are explicit.

## Preparation notes

- No public-profile page-view table, event seam, or production telemetry instrumentation exists today.
- Client-side profile-query counting would miss SSR-only visits and can double-count hydration/navigation.
- Recommended implementation seam: a server-side recording function reached from the public profile request path after validating an active/public profile.
- Recommended storage boundary: a daily provider aggregate keyed by provider and reporting date, without raw IP, user-agent, session token, email, or fingerprint.
- Still requiring a decision: bot handling, deduplication window, retention, timezone basis, consent behavior, low-volume suppression, and whether zero-history providers return zero or unavailable.

## Ruled out

Public profile page views are removed from the first-release analytics scope. Do not add page-view instrumentation, storage, aggregation, or a page-view card as part of this effort.
