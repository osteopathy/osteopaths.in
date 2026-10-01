---
type: grilling
blocked_by: [06, 10]
undermined_by: []
assets: []
---

# Define provider transfer and the approval workflow across an Entity's locations

## Question

Settled: the Entity can handle provider roles across the Shared locations under it, including moving a provider from one location to another and running the approval workflow when a provider applies; and the Working agreement is always with the Shared location, never with the Entity. Decide how those operations actually work:

- **Transfer.** An Entity admin moves a member from location A to location B. Because the agreement stays with the location, A's agreement ends and B needs its own. What must the provider consent to, is the move atomic (a member is never in neither or both), and what happens to A's future Appointments, Schedule windows, Offering catalog opt-ins, and money already attributed? Is a transfer also allowed when the provider will remain at A (a copy rather than a move)? What happens to the provider's Working arrangement when it is stricter at one end?
- **Application and approval.** A provider applies to a Shared location or to an Entity. Who approves: the Location admin, the Entity admin, either, or whichever the Entity's policy names? Can an Entity set a policy such as "applications to any of my locations are approved centrally"? The states of an application, what the applicant and each approver see, and how a decision at the Entity relates to a decision at the location.
- What an Entity can and cannot do to a provider *without* the provider's consent: remove them from a location, end an agreement, change a Working arrangement.
- How a provider under an Entity is shown its locations: the provider app's switching between locations, next to the existing Service switcher.
- The audit record for every transfer, approval and removal, aligned with the audit-every-mutation contract in the platform admin console specification.

## Done when

Transfer and approval are specified as transitions with their consent, effects on Schedule windows, Appointments and money, and audit records, so they can be implemented and tested without further judgment calls.

## Ruled out

Ruled out when the product owner narrowed this effort to Shared locations only. A tier above a Shared location (an owner that groups several locations under one name, moves providers between them, and holds financial KYC once) is deferred to a fresh effort if it is ever wanted. Nothing in the Shared location data model closes it off: the companion row can gain an optional owning reference later.

