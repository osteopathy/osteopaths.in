---
type: grilling
blocked_by: [05]
---
# Define Lifecycle Vocabulary and Restoration

## Question

What canonical lifecycle states, transitions, restoration rules, and Better Auth account-control effects apply to Users, Organizations, Teams, Services, providers, and Offerings?

## Done when

Every managed entity has an explicit state vocabulary and transition contract without contradictory status meanings.

## Answer

Use explicit entity-specific states:

- User: Better Auth-native `active`, `suspended`, and `disabled`
- Organization, Team, Service, and Offering: `active` or `archived`
- Service provider: `pending`, `active`, `inactive`, or `suspended`
- Membership: `active` or `revoked`
- Invitation: `pending`, `accepted`, `rejected`, `canceled`, or `expired`

Archived states are not restorable. They preserve all historical records and require a new replacement record for future activity. Hard deletion remains limited to unreferenced records or separately approved privacy/legal erasure; archive does not itself authorize deletion. Provider `inactive` is a temporary paused state; `archived` is not a provider product state.

Suspending or disabling a User uses Better Auth account/session controls, blocks sign-in, and invalidates sessions without archiving the User's provider record, changing memberships, or rewriting history. Provider and Offering archival blocks future discovery or Booking activity as applicable. Existing Appointments, Booking requests, Clients, snapshots, and audit records are never rewritten or auto-canceled.
