---
type: grilling
blocked_by: [05]
---
# Define the Public Event URL and Reserved Names

## Question

Each Event gets its own shareable public page. The appointment-flow survey found that `/events/<slug>` should not collide structurally with `/$service`, the way `/articles/$articleId` does not, but that names can collide: nothing stops a Service slug or a provider username from being `events`, which would shadow paths, and a bare `/events` would be treated as a username profile.

Is `/events/<slug>` the right public path, or should it live somewhere else? Should a bare `/events` exist, and if so what is on it? Which names become reserved (`events`, and what else that is already a static sibling), how is that enforced for Service slugs and usernames, and what happens if such a Service or username already exists in the data? Event slugs are globally unique today and carry a timestamp suffix: is that the public identifier, and what happens to an Event's URL if its title changes or it is cancelled? Where does the canonical origin come from, given `SITE_ORIGIN` is hard-coded to localhost in five places?

The certificates decision adds a second public path: each Certificate has its own unguessable public page (carrying a person's name, so it should stay out of search indexes). That path needs a home and a reserved word alongside the event page's, and the same canonical-origin answer.

The guest self-service decision adds a third path: each Registration's private page, opened by an unguessable token in the URL, which must stay out of search indexes and must not leak the link onward. Like the event page and the certificate page, it needs a home and a reserved word.

## Done when

There is a decided public URL and slug rule, a reserved-name rule with its enforcement points and a check for existing rows, a rule for what a cancelled or renamed Event's URL does, and a decision on the canonical origin.

## Answer

**Public paths.**
- The Event page is `/events/<slug>`.
- A guest's registration page is `/events/<slug>/r/<token>`. It sits under its Event, so it needs no extra reserved name and its link shows which Event it is for. It is never indexed and does not leak the link onward.
- A Certificate page is `/certificates/<id>`, with an unguessable identifier. It stands alone because a Certificate outlives the Event page, and it is never indexed.
- The door-staff check-in link should also live under `/events/<slug>/...`, so it adds no new reserved name; that ticket sets its exact shape.
- Provider-app paths such as `/$service/events` are unchanged and stay behind sign-in.
- The bare `/events` is a public list of events (see below).

**Reserved names.** One shared reserved list is enforced everywhere a username or Service slug is created or changed: onboarding username generation, profile editing and admin Service creation. It covers the real top-level pages (admin, api, articles, about, brand, examples, providers, sign-in, sitemap.xml, robots.txt, terms-and-conditions, privacy-policy) plus the names this map adds (`events` and `certificates`). Today usernames are only checked against existing Service slugs and other usernames, so a provider could take `admin` or `providers` and be shadowed by a real page; the shared list closes that gap. Keeping the list in step with the routes (for example, a test that fails when a top-level page is missing from it) is a suggestion, not something chosen here. No existing username or Service slug collides in the multi-service database (24 usernames and 6 Services, read-only); another database may differ.

**An Event's slug.** It is built from the title plus a short random suffix (today it is a timestamp) when the Event is first published, and is then fixed, so shared links survive a title edit. A draft's slug can still change. A cancelled Event keeps its URL and shows its banner; a deleted Event is gone and its slug is not reused. An unknown slug is not found.

**Draft preview.** A signed-in lead organizer or co-organizer opening a draft Event's URL sees the page with a Draft banner; anyone else gets not found.

**One configured site origin.** A single environment-driven origin replaces the five hard-coded `http://localhost:3000` values (in the article SEO helper, the root route, the Service route, the sitemap and the about route), including on existing pages. It is used for canonical tags, the sitemap, shared Event links, and the links in announcements and WhatsApp messages.

**What search engines may index.** Publicly listed Events that are published or postponed are indexed and appear in the sitemap. Cancelled, ended, unlisted and draft Events are not. Registration pages and Certificate pages never are. The `/events` list is indexable, and its Past view is not.

**The `/events` list.** A public list of upcoming Events across every Service, ordered by start time, twenty at a time with "show more". Each card shows the title, the date and time in the Event's zone (with the viewer's local time), the format, the price, the Service, the organizer and places left. Filters: Service, format (in person, online, hybrid) and free or paid. It includes Events from every Service whatever that Service's status, following the Service linkage decision. A **Past events** view lists listed Events that have ended, as an archive, and is not indexed. Cancelled Events are not listed in it. Text search and a place or distance filter are not in this release.

**Derived, not chosen here.** A postponed Event has stale dates, so the upcoming list shows it after the dated ones, flagged "Postponed, new date to come", until it is republished or cancelled (this is how the lifecycle decision's "listed, flagged as postponed" applies). The Past view is newest first and uses the same cards and filters.

**Consequences for other tickets.**
- Service linkage: the "Service or hub listing" it left open is now partly decided. A global `/events` list exists; a per-Service listing, a hub view and a calendar remain in the fog.
- Door-staff check-in link: place the link under `/events/<slug>/...`.
- Schema changes: the slug is generated at first publish with a random suffix and never changes after; the list needs an index on start time, status and public listing; and reserved-name enforcement lives beside the username and Service slug checks.
- Notifications: announcements and WhatsApp messages build their links from the configured origin.
- Certificates and guest self-service: their pages use the paths above and stay out of search.
