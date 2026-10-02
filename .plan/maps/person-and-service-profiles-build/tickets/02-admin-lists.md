---
type: task
blocked_by: []
claimed_by:
---
# Admin-edited lists

## Question

Add admin settings for each Service: the default offering (name, duration, price; fallback "<Service name> Consultation"), the practice setting list (seeded from today's seven options) and the specialization list (seed osteopathy; Kaal Gyan has none).

## Done when

An admin can edit all three per Service; seeds exist; a new profile uses the default offering. Committed with tests; the styleguide is followed.

## Answer

Built on 2026-10-03.

- **Two new per-Service settings** on the Service record: `defaultOffering` (name, minutes, price; empty means "<Service name> Consultation", 60 minutes, free) and `practiceSettings` (the list behind "Are you practicing?", seeded with today's seven options). Migration `0014_service_defaults.sql` adds both columns; **it is generated but not applied to any database**. Run `npm run db:push` when ready.
- **Admin screen:** a "Provider defaults" card on each Service's admin page edits both, with validation, a reason field and an audit-log entry.
- **Default offering is live:** creating a provider profile now uses the Service's default offering instead of the hardcoded "Osteopathy Consultation".
- **Specializations:** the admin screen already had a full editor, so no code was needed. **Data task, not code:** add osteopathy's specializations (and Kaal Gyan's, if wanted) through that screen before launch; the five other Services already have three or four each.
- **Not done here:** the "Are you practicing?" question does not read the new list yet; the profile fields ticket wires it in.
- **Checked:** 310 tests pass (new tests for the helpers and the default offering); typecheck clean in every touched file.
