---
type: task
blocked_by: []
undermined_by: []
assets: []
---

# Implement the events schema and migration

## Question

Per [Define the Schema Changes and Data Migration](../../events-module/tickets/15-schema-changes-and-migration.md), including every "updated by" note on it (edits after Registrations, admin oversight, registrant data handling):

- Rebuild `event`, `event_session`, `event_organizer`, `event_service` and `event_registration` in the new shape and create the new tables (Companions, attendance, action log, registration and check-in links, Certificates and their edits, activity feed and its read state, change notes, admin audit log, reports, outside speakers, rate limiting).
- Ship the safety guard at the top of the migration (abort if any event or registration row exists), the partial unique indexes, the check constraints and the delete trigger as hand-written SQL in the same migration file.
- Update the Drizzle schema files, exported types and relations, and the existing code that reads a removed or renamed column so the app still builds and its tests pass. Keep unused legacy columns inert.
- Tests using the migration test pattern already in `src/db/migrations`: a fresh database migrates cleanly, the guard aborts a database that has an event, the trigger refuses to delete a Registration with a payment record, and the partial indexes reject a second active Registration for one email.

The migration file needs human sign-off and is applied by the database owner; do not apply it to any live database.

## Done when

The schema matches the schema ticket table by table, the migration is generated and reviewed but not applied, its tests pass, and the app builds with no reference to a dropped column.
