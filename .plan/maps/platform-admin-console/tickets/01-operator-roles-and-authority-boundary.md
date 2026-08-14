---
type: grilling
blocked_by: []
---
# Define Operator Roles and Authority Boundary

## Question

What are the platform-admin console's operator roles, capabilities, and explicit prohibitions across Users, Organizations, Teams, Services, providers, Offerings, and operational records?

## Done when

A capability matrix is precise enough to authorize every first-release panel action without inventing permissions or allowing sensitive-history edits.

## Answer

Use three console roles:

- **Platform-admin** is global and may assign console roles/scopes, manage global configuration, and perform audited destructive administrative actions. It still cannot impersonate Users or edit sensitive Client/Appointment history.
- **Support/operator** is explicitly scoped to permitted Services and/or Organizations. Within scope it may manage User status, Organization/Team membership and invitations, and non-destructive Service, provider, and Offering configuration. It may not assign platform roles, delete records, export data, impersonate Users, or edit sensitive Client/Appointment history.
- **Read-only analyst** is explicitly scoped to permitted Services and/or Organizations and may view and drill down only. Analysts cannot mutate or export data.

Better Auth remains the source of truth for identity, memberships, invitations, and role assignment. The console policy layer assigns platform roles and scopes, treats Better Auth's active Organization/Team as UI context only, and re-checks capabilities and target scope server-side for every request.
