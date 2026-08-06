# Public Profile SEO and Sharing

## Destination

Deliver a production-ready SEO package for each active `/$username` public profile: server-rendered metadata with safe fallbacks, a branded Satori-generated Open Graph image, generic truthful JSON-LD, and search-engine discovery through sitemap and robots controls.

## Notes

- Domain: service provider public presence.
- Consult `CONTEXT.md` for the canonical terms `public profile`, `service provider`, and `social link`.
- The first JSON-LD version is intentionally generic: `ProfilePage` with a `Person` main entity and only public fields.
- Invalid or inactive usernames should be `noindex`; active profiles should be indexable.
- OG images should be cached for one hour with stale-while-revalidate.
- This map records decisions only. Implementation, automated tests, and deployment are downstream unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Public Profile SEO Data Seam](tickets/01-public-profile-seo-data-seam.md) — the `/$username` route loads the public profile on the server, reuses the shared React Query cache, emits canonical metadata, and marks missing or inactive profiles `noindex,nofollow`.
- [Define the Branded Public Profile OG Image](tickets/02-og-image-generation-and-cache.md) — `/api/og/$username` returns a 1200×630 Satori profile card with photo/initials fallback and one-hour stale-while-revalidate caching.
- [Define Generic Public Profile JSON-LD](tickets/03-generic-profile-json-ld.md) — active profiles emit generic `ProfilePage` JSON-LD with a `Person` main entity and only public fields.
- [Define Public Profile Sitemap and Robots Controls](tickets/04-public-profile-discovery-controls.md) — active public profiles are listed in `/sitemap.xml`, while `/robots.txt` excludes provider-app, API, and sign-in routes.
## Not yet specified

## Out of scope

- SEO for the provider directory, booking routes, authenticated provider-app routes, or client-facing routes other than `/$username`.
- Service-specific schema types beyond the generic `ProfilePage` + `Person` model.
- Changing provider profile fields or public visibility rules.
