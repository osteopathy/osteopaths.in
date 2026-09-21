---
type: grilling
blocked_by: [02, 03, 06, 08, 09, 10, 11, 12, 13, 17, 18, 19]
---
# Define the Schema Changes and Data Migration

## Question

Once behaviour is settled, what must change in the events schema, and how do existing rows move across safely?

Consider: making the Registration's user link optional and adding a guest access token; a uniqueness rule against duplicate Registrations; a transactional way to maintain the capacity count; guest rows or a guest count; payment and refund linkage to the payment components chosen in the payments ticket; certificate fields; writing the Event–Service link for existing events; how deletion is prevented from cascading away Registrations, and their payment and ledger rows, which must stay immutable; and the indexes the public pages need. Also decide what stays unused in the schema (recurrence, reminders, custom registration fields) and whether it is left alone or removed.

The event lifecycle decision fixes the deletion rule: a lead organizer may delete an Event after a warning, but deletion must be refused when any of its Registrations has a payment record, so the schema needs a guard for that rather than only removing the cascade. It also drops `completed` as a stored status (it is derived from the end time).

## Done when

There is a list of schema changes and a migration plan for existing data that a developer could implement without re-deciding behaviour, with each change tied to the ticket that required it.
