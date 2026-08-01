# Provider Workspace Navigation and Practice Configuration

## Destination

An implemented provider workspace whose navigation follows daily frequency and first-principles task grouping: appointments are the primary tab; lower-frequency practice and account configuration are consolidated in Settings; articles, clients, testimonials, events, inbox, and notifications remain directly reachable where they support daily work or publishing.

## Notes

- Domain: service-scoped provider workspace, currently defaulted to osteopathy.
- Consult `docs/agents/frontend-development.md` for route ownership, feature slices, shared forms, and responsive workflows.
- Consult the provider database schema under `src/db/schema/service/provider/` before changing navigation or adding configuration surfaces.
- This effort carries implementation through the map; tickets resolve decisions that must be settled before each implementation slice.
- Current product direction from the discussion: theme is device-local; notification preference is account-synced; public profile visibility is distinct from appointment acceptance.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Decide Offering-Owned Appointment Types](issues/03-offering-owned-appointment-types.md) — offerings remain a separate provider menu and may be attached optionally to appointments through the existing offering relationship.
- [Define the Appointments-First Provider Workspace](issues/01-appointments-first-workspace.md) — appointments are a fixed primary tab with filters only; client name/phone search belongs to Clients, and Inbox is a fixed coming-soon tab.
- [Define the Phase-One Fixed Provider Tabs](issues/06-phase-one-fixed-tabs.md) — the bottom navigation is fixed to Appointments, Clients, Inbox, and Settings; the old editable three-module preference is retired.
- [Define Provider Public Visibility](issues/04-provider-visibility-contract.md) — Settings controls `isPublic` independently from appointment acceptance and provider lifecycle status; hidden providers leave the public directory and profile route.

## Not yet specified

- How Settings presents offerings, availability, preferences, credentials, and personal profile details without becoming an overloaded form.
- The account-level notification preference contract and how the existing generic notification table should represent muted non-critical alerts.
- The implementation order and route migration for the current configurable bottom-bar modules, beyond the fixed phase-one tab shell now in place.
- The detailed workflows for articles, testimonials, events, clients, inbox, and notifications after the new information architecture is fixed.

## Out of scope

- Redesigning the public patient directory beyond links and visibility behavior needed by provider settings.
- Building a general multi-service marketplace navigation model.
- Adding a reusable appointment-type taxonomy after deciding to keep appointment types inside offerings.
- Shipping Posts (Articles, Events, and other updates) in phase one; this is deferred until a later phase.
