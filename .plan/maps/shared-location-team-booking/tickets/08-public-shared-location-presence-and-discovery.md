---
type: grilling
blocked_by: [01]
undermined_by: []
assets: []
---

# Define the public Shared location page, URL space and discovery

## Question

Settled: the Shared location page lives at the static prefix `/location/{slug}`. Decide what is on it and how it is found:

- Contents: the place (address, hours, map), its purpose, Offering catalog, members, and the two booking entries (Team booking and choosing a named member). What does a member's own public profile show about their Shared locations, and vice versa?
- Slug rules: `location` becomes a reserved word beside Service slugs and usernames. Which collision checks are needed, in which direction, and whether a Shared location slug is immutable like a Service slug.
- Discovery: does a Shared location appear in a Service's directory, in the hub search and "browse all providers" grid, and in the sitemap? A Shared location spans Services, so how does it appear under each Service's status rules, including a member's Service being retired or deactivated.
- Visibility control: when a Shared location or a member is hidden, and how SEO and structured data describe a Shared location.
- Shared events and articles: whether the public page lists the events and articles members have shared with the group (published only, with attribution), and how they interact with each member's own public profile. The sharing mechanics are in their own ticket; the switching between Personal and Group workspaces in the provider app is decided in the Group workspace ticket.

## Done when

The page contents, the URL and reserved-word rules, and the discovery and visibility rules are specified across the Shared location page, member profiles, directories, hub and sitemap.
