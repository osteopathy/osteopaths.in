---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define the Branded Public Profile OG Image

## Question

What should the Satori-generated Open Graph image endpoint render for an active `/$username` profile, how should it handle missing photos or fields, and how should it cache generated output?

## Done when

The decision specifies the 1200x630 branded profile-card content, deterministic fallback rendering, endpoint/error behavior, resource loading constraints, and one-hour stale-while-revalidate caching policy.

## Answer

The `/api/og/$username` endpoint returns a 1200×630 branded SVG profile card generated with Satori. It includes the display name, place, location, public profile label, and username, with a fetched profile photo when safe or deterministic initials otherwise. Only active public osteopathy profiles are served; missing profiles return 404. Responses use one-hour public caching with stale-while-revalidate, and bundled Inter font data avoids a runtime font dependency.
