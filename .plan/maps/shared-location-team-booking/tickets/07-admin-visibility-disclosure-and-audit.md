---
type: grilling
blocked_by: [01, 03]
undermined_by: []
assets: []
---

# Define Location admin visibility, client disclosure and audit

## Question

Settled: a Location admin sees appointment details and the client's name (not clinical notes or inbox threads), the client is told at booking, and every admin view is audited. Decide the specifics, because this is health data:

- Exactly which fields an admin sees per Appointment and per client, and how that maps onto the per-provider client records (`serviceProviderClientTable`) that exist today. Do admins see a client's other Appointments with different providers, or only with members of their Shared location?
- Disclosure: the wording, where it appears (Shared location page and booking flow), whether acceptance is recorded per Appointment, and what happens to a client who declines.
- The audit record: actor, target Appointment and client, action, timestamp, reason if any, retention, and how it aligns with the audit-every-mutation contract in the platform admin console specification. Does *viewing* count, and can members see who viewed their appointments?
- Whether platform admins and members are subject to the same disclosure.
- What happens to a client's already-visible history when a provider leaves the Shared location.
- Member privacy in the Group workspace: settled as private by default (other members see only "busy" blocks) with a per-member opt-in to share details, and never applied to Location admins. Decide the granularity (per member, per Appointment, or per Service profile), exactly what other members see when a member has not shared (times only, the Offering, the location), whether an opt-in can be withdrawn and what other members retain after that, and how it interacts with an Unassigned booking (details are visible to whoever may claim it). Does the disclosure shown to the client say anything about other members?

## Done when

The visibility matrix, the disclosure and consent record, and the audit record shape are specified so they can be implemented and tested, with the client-facing text drafted.
