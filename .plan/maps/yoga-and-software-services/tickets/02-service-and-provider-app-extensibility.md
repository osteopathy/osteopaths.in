---
type: research
blocked_by: []
---
# How much of the Service and provider app is appointment-shaped?
## Question
Read the `multi-service-platform` and `person-and-service-profiles` maps and the code under `src/db/schema/service/`, `src/features/provider-app/`, `src/features/services/` and `src/features/admin/services/`. Report: what a Service row configures today, which provider-app modules (offerings, appointments, locations, clients, events, articles, page content, analytics, payments, coupons, sponsorship, community) are Service-agnostic and which assume appointments or clinics, how the public profile composes its sections, and where Credentials and Page content live. Say what it would take to hide or show modules per Service.
## Done when
A findings file with a module-by-module table (agnostic / appointment-shaped / unclear) and a list of schema or navigation points that would need to become per-Service.
## Answer
Full findings: `.plan/research/service-and-provider-app-extensibility.md`.

**Headline:** No Service-level module gating exists today. A Service row (`serviceTable`) configures only identity, status, application review mode, onboarding-field overrides, default Offering and practice-setting list. Every Service sees the whole provider app, which is appointment-shaped at its core.

| Class | Modules |
|---|---|
| Agnostic | Events (schema: sessions, registrations, attendance, certificates exist; provider UI is basic CRUD), Articles, Page content (about/approach/FAQs only), Credentials, Social links, Inbox, Community, Sponsorship, System settings, Specializations, Stat definitions |
| Appointment-shaped | Offerings, Appointments, Availability, Booking preferences, Locations, Clients (as built), Analytics, Payments, Coupons, Activity log |
| Unclear | Testimonials (patient wording), Public details (onboarding-era career fields), Events UI completeness |

**Public profile:** one monolithic page (`src/features/osteopathy/public-profile-page.tsx`) with hard-coded sections (offerings, about, locations, credentials, testimonials, articles+events, FAQ), each hidden only when empty; "Book an appointment" CTA depends on Offerings; copy and JSON-LD are osteopathy-flavoured. Credentials live in `service_provider_credential`; Page content in `service_provider_page_content` (+ revisions), fixed three-slot shape.

**Per-Service change points to hide or show modules:**
1. `serviceTable`: add an enabled-modules (capability) JSON column, defaulting to all; admin card next to `onboarding-fields-card.tsx`.
2. `PROVIDER_APP_MODULES` omits appointments, location, payments, page-content, credentials; grow it or replace with capability bundles.
3. Navigation: `bottom-app-bar.tsx` / `PHASE_ONE_PROVIDER_TABS` (hard-coded Appointments, Clients, Inbox, Settings), settings hub `profile-settings/index.tsx`, `header-user.tsx` (`MENU_SERVICE='osteopathy'`), `/$service/dashboard` redirect to appointments.
4. Enforcement: route guards plus `requireOsteopathyProvider` (18 callers) as the server chokepoint.
5. Profile must-haves and `serviceProviderTable` NOT NULL address/contact/years columns and osteopathy enums.
6. Public profile section list, copy, stats (`precomputedStats` "Total appointments"), JSON-LD, default-Offering seeding on onboarding.
