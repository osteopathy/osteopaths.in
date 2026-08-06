---
type: grilling
blocked_by: [01]
claimed_by:
---
# Define Public Profile Sitemap and Robots Controls

## Question

How should active `/$username` Public profiles be exposed to search engines through sitemap and robots controls, while excluding authenticated/provider-app routes and keeping invalid or inactive profiles out of indexing?

## Done when

The decision specifies URL inclusion and filtering, sitemap generation and refresh behavior, robots directives, canonical host handling, and failure behavior.

## Answer

`/sitemap.xml` lists usernames from active, public osteopathy providers and applies a short cache. `/robots.txt` allows public routes, points crawlers to the sitemap, and disallows `/osteopathy`, `/api/`, and `/sign-in`; the static public robots file mirrors these rules.
