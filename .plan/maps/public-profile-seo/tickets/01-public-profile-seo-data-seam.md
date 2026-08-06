---
type: grilling
blocked_by: []
claimed_by:
---
# Define the Public Profile SEO Data Seam

## Question

How should the `/$username` route fetch and reuse the active Public profile data so the route head, initial HTML, and React Query hydration share one server-side result, while invalid or inactive usernames receive safe noindex/not-found behavior?

## Done when

The decision specifies the server/client loading boundary, cache behavior, canonical URL source, invalid-profile response policy, and the profile fields available to downstream metadata, OG, and JSON-LD work.

## Answer

The `/$username` route now uses a server loader backed by shared `publicProfileQueryOptions`, so the profile is available to route metadata and initial rendering through the same React Query cache key used by the page. Active public profiles receive canonical, title, description, Open Graph, and Twitter metadata; missing or inactive profiles receive fallback metadata with `noindex,nofollow`. The canonical host is `https://osteopaths.in`.
