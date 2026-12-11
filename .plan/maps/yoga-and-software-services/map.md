# Yoga and Software Engineering Services

## Destination

A decision-complete, implementation-ready specification for adding two new Services to the multi-Service platform, and for moving everything on the personal portfolio site (q1b.dev) into them:

- **Yoga Service.** A yoga teacher can run multi-day workshops (typically 3-4 days) end to end: each day either full-day or a few hours, with registration, attendance and certificates.
- **Software Engineering Service.** A software engineer keeps a public, dated backlog history of projects, work experience and skills. When freelancing is enabled on their profile, visitors can send them a project request.
- **q1b.dev content.** The existing q1b collections (articles, projects, work experience, certificates, yoga sessions, knowledge series, videos, photos, tags) have a defined home in the platform, and the fate of the standalone Astro/TanStack site is decided.

This map records decisions only; implementation follows in a downstream `-impl` map, matching this repo's convention.

## Notes

- Domain: platform Services, Events, Service provider profiles, public profile content. Consult `CONTEXT.md` for `Service`, `Service provider`, `Public profile`, `Provider page content`, `Event`, `Event organizer`, `Registration`, `Attendance`, `Certificate`, `Offering`, `Booking request`, `Credential`.
- Inherit the `multi-service-platform` map as constraints, not open questions: one distinct Service provider profile per (User, Service); Services are created and configured by platform admins; Service status lifecycle; `/$service/*` routing; per-Service review mode. Also inherit `events-module`, `person-and-service-profiles` and `provider-page-content` unless a ticket explicitly reopens them.
- The platform's current provider app is shaped around appointments (offerings, locations, availability). Tickets must say which provider-app surfaces each new Service shows or hides rather than assuming the osteopathy shape.
- Source of the q1b content: `~/github.com/q1b/src/data/` (schemas in `~/github.com/q1b/src/content.config.ts`, CMS config in `.pages.yml`). The q1b repo has an in-progress `migrate/tanstack-start` branch that ported the toolchain only; no pages were ported.
- Standing preferences: reuse platform concepts before adding aggregates; new aggregates need a one-line reason why Event / Offering / Page content do not fit.
- The platform becomes modular: a Service composes capability Modules (articles, events, appointments, locations, availability, client records, messaging, notification channels, portfolio, project requests) rather than inheriting one app shape. The module architecture ticket is decided before either Service shape.
- Planning only. Do not implement, migrate data, or deploy from this map.

## Decisions so far

<!-- one line per closed ticket: [title](link): gist -->

- [What do Events already support for multi-day workshops, and where do they fall short for yoga?](tickets/01-events-fit-for-yoga-workshops.md): Multi-session Events, per-session attendance, capacity and certificates are designed in `events-module/spec.md` but unbuilt (`events-impl`); gaps for yoga are repeat runs, a daily time window, certificate hours/lineage, deposits and per-session capacity.
- [How much of the Service and provider app is appointment-shaped?](tickets/02-service-and-provider-app-extensibility.md): No Service gates any module today; Events, Articles, Page content, Credentials and Inbox are Service-agnostic while Offerings, Appointments, Locations, Payments and Analytics are appointment-shaped; per-Service modules need an enabled-modules column on the Service, plus changes to nav, `requireOsteopathyProvider` and the monolithic public profile; the `person-and-service-profiles` fixed tab bar conflicts with a Service that has no appointments.
- [Platform module architecture](tickets/09-platform-module-architecture.md): A Module is a code-registered capability that each Service enables via admin-editable data on the Service row; navigation, guards and public-profile sections derive from it; hard `requires` only for true dependencies; WhatsApp/email are platform adapters, not Modules; osteopathy is backfilled with everything enabled and the refactor ships first.

## Not yet specified

- **Public profile presentation for each Service.** How the software engineer's backlog and the yoga teacher's workshops render on the public profile, SEO/JSON-LD, sitemap entries. Depends on the portfolio model and Yoga workshop shape.
- **Money.** Workshop fees and refunds already exist for Events; whether freelance project requests ever carry a deposit or quote is open until the request lifecycle is decided.
- **Admin console card for Modules and channels.** The mechanism is decided; the card, requirement checks and audit trail follow.
- **Notification event catalogue and channel adapter contract.** Which events Modules publish and what a channel adapter must implement; follows from the Module registry and the two Service shapes.
- **Module registry contract.** The exact shape of a Module definition (routes, sections, guards, settings, requirements) — an implementation-level detail for the `-impl` map unless a Service-shape ticket needs it sharper.
- **Certificates for workshops.** Whether the existing Certificate format fits a multi-day yoga workshop with a teacher's lineage line; depends on the Yoga workshop shape.
- **Recurring bookings, packages and guardians.** Weekly repeating slots, session packages or monthly fees, and a guardian as the contact for a Client (tutors, yoga classes, barbers with regulars). Cuts across `appointments`, `events`, `payments` and `client-records`; sharpen once the two Service shapes are decided.
- **Service-specific client intake fields.** What a Client profile and a Registration collect differs by Service (birth details for an astrologer, grade and subject for a tutor, health notes for yoga, hair type for a barber). Whether `client-records` lets a Service define its own intake fields, and how they relate to Registration intake on `events`. Also prepaid-before-confirm payment and delivering a file (report) after a session.
- **Implementation breakdown.** The `-impl` map, its ordering and migrations.

## Out of scope

- A freelancer marketplace: bidding, matching clients to many engineers, escrow, invoicing and contracts. A project request goes to one provider only.
- Brand and marketing positioning of the platform.
- Client-to-provider in-app messaging (tracked under `product-growth-roadmap`).
- Implementing anything.
