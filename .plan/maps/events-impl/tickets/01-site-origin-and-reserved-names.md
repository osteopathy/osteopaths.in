---
type: task
blocked_by: []
undermined_by: []
assets: []
---

# Implement the site origin and the shared reserved-name list

## Question

Per [Define the Public Event URL and Reserved Names](../../events-module/tickets/17-public-event-url-and-reserved-names.md):

- Replace the five hard-coded `http://localhost:3000` values (article SEO helper, root route, Service route, sitemap, about route) with one environment-driven site origin, used for canonical tags, the sitemap and any absolute link. A missing value in production must fail loudly, not fall back to localhost.
- Add one shared reserved-name list (admin, api, articles, about, brand, examples, providers, sign-in, sitemap.xml, robots.txt, terms-and-conditions, privacy-policy, events, certificates) and enforce it wherever a username or a Service slug is created or changed: onboarding username generation, profile settings and the admin Service creation form. Add a test that fails when a top-level route file is missing from the list.
- Existing rows are checked read-only; report any collision instead of changing data.

This slice has no dependency on the schema and closes two gaps that exist today.

## Done when

No hard-coded localhost origin remains in the SEO paths, the reserved list is enforced at every entry point with tests, a top-level route missing from the list fails a test, and the change is verified in the running app.
