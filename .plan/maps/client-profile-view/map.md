# Shared Client Profile View

## Destination

A handoff-ready product/UX and implementation decision spec for a shared Client profile screen reachable from appointments and the Clients list, with provider-owned details, appointment views, edit support, client creation/linking, and deliberate profile merging.

## Notes

- Domain: service provider-owned Client profiles and their Appointment relationships.
- Consult `CONTEXT.md`, `docs/agents/frontend-development.md`, and `docs/styleguide.md`.
- Reuse the existing `ResponsiveFormOverlay` and `ClientEditor` for create/edit workflows.
- Client details and appointment data remain separate provider-authorized queries.
- Ticket 06 closes the product and implementation decisions; the listed handoff checklist is the downstream implementation boundary.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->
- Ticket 01: Shared read-only profile route with distinct View/Edit actions, contextual appointment entry points, Back preservation, and in-place overlay editing ([details](tickets/01-shared-profile-route-and-entry-points.md)).
- Ticket 02: Separate provider-authorized profile and appointment queries with four lifecycle/date views, bounded cursor pagination, and independent UI states ([details](tickets/02-client-detail-and-appointment-query-contract.md)).
- Ticket 05: Shared controlled edit overlay remounts the existing ClientEditor, closes in place on successful profile saves, preserves drafts on errors/cancel, and invalidates profile, list, provider appointment, and client-appointment queries ([details](tickets/05-shared-edit-overlay-and-refresh-contract.md)).
- Ticket 03: Appointment-context Client creation/linking with snapshot prefill, provider-scoped duplicate review, explicit attach-or-create decisions, atomic link mutations, refresh, and optional profile handoff ([details](tickets/03-add-and-link-client-from-appointment.md)).
- Ticket 04: Deliberate More-actions merge with provider-selected target, side-by-side conflict decisions, linked-user safeguards, atomic appointment reassignment, immutable audit history, source archival, and canonical-target navigation ([details](tickets/04-client-profile-merge-workflow.md)).
- Ticket 06: Scenario acceptance matrix and implementation handoff checklist close the route, query, create/link, edit, merge, authorization, responsive/accessibility, refresh, and scope decisions ([details](tickets/06-handoff-acceptance-and-scope.md)).

## Out of scope

- Editing appointment lifecycle fields from the Client profile.
- Global User-profile or cross-provider identity management.
- Redesigning the existing Clients or Appointments information architecture beyond the entry points required here.
- Implementing the feature, database migrations, automated tests, or deployment.
