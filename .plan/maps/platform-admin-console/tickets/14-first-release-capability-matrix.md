---
type: grilling
blocked_by: [01, 03, 05, 06, 12]
---
# Define the First-Release Capability Matrix

## Question

What exact capabilities may each console role perform for each first-release resource and action, including global versus scoped access and destructive/erasure boundaries?

## Done when

Every first-release navigation item and mutation maps to an explicit role, capability, scope rule, and denial behavior.

## Answer

| Resource/action | Platform-admin | Support/operator | Read-only analyst |
| --- | --- | --- | --- |
| Overview, Users, Organizations, Teams, Services, providers, Offerings | Global read | Scoped read | Scoped read |
| User account controls | Global | Scoped to related in-scope Users | None |
| Memberships and invitations | Global manage; role/scope assignment | Scoped manage | None |
| Service/provider/Offering configuration | Global manage | Scoped non-destructive manage | None |
| Archive/disable | Global | Scoped | None |
| Organization ownership transfer | Global | Scoped | None |
| Client/Appointment operational records | Read; no history edits | Scoped drill-down read; no history edits | Scoped drill-down read; no history edits |
| Audit log | Global read; access audited | None | None |
| Legal/privacy erasure | Execute approved erasure only | Submit request only | None |
| Exports, impersonation, sensitive-history edits | None | None | None |

User scope is granted when the User is related to any in-scope Organization/Service or owns an in-scope provider record. Effective scope remains the union of grants, client filters only narrow it, and all denials use the centralized 401/403/indistinguishable-not-found policy.
