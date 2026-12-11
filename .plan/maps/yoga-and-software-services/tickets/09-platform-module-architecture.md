---
type: grilling
blocked_by: [02]
---
# Platform module architecture
## Question
Make the platform generic so each Service composes the capabilities it needs instead of inheriting an appointment-shaped app. Candidate modules: articles, events, appointments (offerings, bookings), locations, availability, client records, messaging (inbox, community), notification channels (WhatsApp, email), plus the new portfolio and project requests. Decide: what a Module is (schema, provider-app navigation and routes, public-profile sections, server guard, settings) and where the registry lives; whether Services enable modules through data on the Service row; how modules declare dependencies (for example appointments on availability and locations, events on locations, payments on appointments or events, client records on any module that creates clients); whether notification channels are modules or platform infrastructure that modules publish events to; how existing osteopathy keeps its behaviour; what replaces `requireOsteopathyProvider`, the fixed tab bar and the monolithic public profile.
## Done when
The Module concept, its registry, the module list and boundaries, dependency rules, the channel decision, the osteopathy backfill and the replacement of the hard-coded guards and navigation are decided.
## Answer
Decided:

- **Module model.** A Module is a named platform capability made of its schema, provider-app routes and navigation entries, public-profile section(s), a server guard and its settings. Modules are declared in a code-level registry (not invented at runtime). Each Service enables its Modules through admin-editable data on the Service row (the enabled-modules column from ticket 02). The provider-app tab bar, menu, `requireOsteopathyProvider` and the public profile sections are derived from that list.
- **Module list.** `articles`, `events`, `appointments` (offerings and bookings), `locations`, `availability`, `client-records`, `messaging` (inbox and community together), `page-content`, `credentials`, `payments` (attaches to appointments or events), plus the new `portfolio` and `project-requests`.
- **Dependencies.** A Module declares hard `requires` only for true dependencies (`appointments` requires `availability`; `payments` requires `appointments` or `events`). The admin console refuses to enable a Module with unmet requirements. Everything else is an optional integration that activates when both Modules are on; `client-records` requires nothing and is fed by any enabled Module that creates clients.
- **Notification channels.** WhatsApp and email are pluggable platform adapters, not registry Modules. Modules publish notification events and never know which channel delivers them; each Service switches channels on or off in the same admin card as its Modules.
- **Osteopathy cutover.** Osteopathy is backfilled with every current Module enabled, so its behaviour does not change. The refactor (module-aware guard replacing `requireOsteopathyProvider`, registry-driven navigation replacing the fixed tab bar) ships before any new Service is created and is verified against today's osteopathy behaviour. This supersedes the fixed tab bar in `person-and-service-profiles`.
- **Public profile.** The monolithic profile page becomes a shell that renders an ordered list of sections; each enabled Module contributes its own section(s) (events lists workshops, portfolio lists projects, appointments shows the booking button). Hero and contact stay core. Copy and JSON-LD come from the Service/Module, not hard-coded osteopathy text.
- **Term.** "Module", recorded in `CONTEXT.md`.
