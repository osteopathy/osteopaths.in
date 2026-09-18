# Multi-Service Platform Expansion

## Destination

A decision-complete, implementation-ready specification for expanding the platform beyond the single osteopathy vertical into an admin-managed, multi-Service platform:

- Platform admins can create and configure new Service verticals from the admin console (the console already names "Services" and "Service providers" as areas; this map specifies the actual workflow behind them).
- A User who practices more than one Service holds a distinct Service provider profile — with its own onboarding, review, and approval — for each Service, reusing the existing single-Service-per-profile schema rather than redesigning it.
- The provider app's routes and access logic, currently hardcoded to `/osteopathy/*`, become Service-parameterized via a one-time hard cutover; public `/username` profile links are unaffected throughout (they were never nested under `/osteopathy`).
- Providers approved within a Service get a shared Service community room for peer-to-peer discussion, scoped to that Service.
- Clients can discover and browse providers across Services.

This map records decisions only; it does not implement them. Implementation follows in a downstream `-impl` map, matching this repo's existing convention.

## Notes

- Domain: platform Services, provider onboarding, the admin console, and provider-to-provider messaging/community. Consult `CONTEXT.md` for the canonical terms `Service`, `Service provider`, `Service community`, `Connection`, `Conversation`, and `Announcement`.
- The schema already anticipates this: `serviceTable` is a real, admin-manageable row (osteopathy is just its one current row), `serviceProviderTable.serviceId` already ties one provider profile to exactly one Service, and `serviceSpecializationTable` is already defined per Service. Tickets should extend this shape, not replace it.
- Inherit the `platform-admin-console` map's binding decisions as constraints, not open questions: archive/disable rather than delete, audit every mutation, Service creation/configuration is platform-admin scope (support/operator gets non-destructive manage only), versioned/idempotent writes with structured conflicts on stale state, and the "Services" / "Service providers" navigation areas it already named.
- Reuse the `user-to-user-inbox` map's Connection/Conversation schema and PartyKit transport decisions for the Service community room's underlying delivery mechanism where they fit; this map only reopens that map's two explicit scope calls — "default osteopathy service only" and "no group conversations" — for the Service community room. Everything else that map decided about 1:1 messaging stands.
- A Service provider profile belongs to exactly one Service. A User practicing multiple Services holds one distinct Service provider profile — its own onboarding, review, offerings, and username — per Service. This was a deliberate call against a unified cross-Service profile; see "Out of scope."
- Client-to-provider in-app messaging is out of scope for this map; `product-growth-roadmap` already tracks "Inbox and conversations" as the canonical area for it.
- Brand/marketing positioning for a multi-Service platform (the product is currently branded `osteopaths.in`) is a business decision, not an engineering one, and is out of scope here.
- This map is planning only. Implementation, database migrations, automated tests, and deployment are downstream unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Service Admin Workflow](tickets/01-service-admin-workflow.md) — Service creation collects only name/slug/description with Specializations and Stat definitions added afterward; creation auto-provisions the hidden organization; a new `status` lifecycle (`draft → active`, plus reversible `retired` and cascading `deactivated`, with hard delete only while a Service has zero providers/applications) replaces the missing status column; slug is immutable once created; every Service reuses one universal application form.
- [Define Multi-Service Provider Onboarding](tickets/02-multi-service-provider-onboarding.md) — A second-Service application pre-fills (editable) from the User's existing approved profile; review strictness is per-Service configurable via a new `applicationReviewMode` (`manual`/`auto_approve`) field on the Service; username collisions reuse the existing global real-time check; onboarding guard checks move from User-scoped to (User, Service)-scoped.
- [Define the Dynamic Service Routing and Migration Contract](tickets/03-dynamic-service-routing-migration.md) — `/osteopathy/*` becomes `/$service/*` for the provider-app shell and its public entry pages (**amended:** the shell's own index page moves to `/$service/dashboard`, not the bare root, since ticket 05's revision gave that to the public directory instead); the one-time cutover is a hard break with no redirects; Service slugs and usernames now cross-check each other for uniqueness; `provider-access.ts` matches any existing Service slug regardless of status, so a retired/deactivated Service's providers keep their own dashboard access.
- [Define the Service Community Room](tickets/04-service-community-room.md) — One room per Service, backed by new `service_community_membership`/`service_community_message` tables (untouched from the 1:1 Connection/Conversation schema) reusing the same PartyKit transport; membership auto-derives from approval with voluntary leave/rejoin; two Services means two separate rooms; moderation surfaces from the admin's existing Service-provider view with full audit.
- [Define the Multi-Service Public Directory](tickets/05-multi-service-public-directory.md) — **Revised:** `/` is redesigned into a neutral Service hub (no Service favored); osteopathy loses its homepage special-case and gets its own `/osteopathy` directory like every other Service, all with fully siloed filters (no cross-Service search or Service dimension); directory visibility inherits ticket 01's Service-status rules directly.

## Not yet specified

- **Trust-based cross-Service auto-approval.** A review tier that auto-approves a User applying to a second Service specifically because they're already approved in another, rather than the admin blanket-configuring `auto_approve` for the whole Service — a plausible refinement once ticket 02's `manual`/`auto_approve` split ships.
- **Brand and marketing positioning.** Whether the product stays osteopathy-primary with other Services as a secondary offering, or the brand goes vertical-agnostic, is a business decision the platform-mechanics work in this map doesn't block on.
- **Provider-creatable sub-communities.** Named sub-groups within a Service (e.g. "Mumbai osteopaths"), beyond the one shared per-Service room this map specifies, once the single-room model proves out.
- **In-room reporting and automated moderation** for the Service community room, beyond the platform-admin remove/mute capability this map specifies.
- **Client-to-provider in-app messaging.** Tracked separately under `product-growth-roadmap`'s "Inbox and conversations" area; a materially different, trust/verification-heavy problem from provider-to-provider community messaging.

## Out of scope

- A unified provider profile spanning multiple Services (one business identity tagged with several Services) — rejected in favor of one distinct Service provider profile per opted Service, matching the existing schema.
- Brand and marketing positioning changes for the `osteopaths.in` domain and site copy.
- Client-to-provider in-app messaging (see `product-growth-roadmap`'s "Inbox and conversations" area instead).
- Provider-creatable sub-communities beyond the single shared per-Service room.
- Implementing the feature, database migrations, automated tests, or deployment.
