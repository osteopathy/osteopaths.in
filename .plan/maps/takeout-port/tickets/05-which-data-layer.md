---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Which data layer: keep Turso or move to Takeout's synced SQLite

## Question

Decide where Carepath's data lives once the provider app is rebuilt: Takeout's model (SQLite in a Durable Object with Zero-style sync), the current Turso database behind an API the new app calls, or a mix (sync for a provider's own live data, Turso as the record).

Weigh, using the findings from the research tickets: our relational model (a person with several Service provider profiles, appointments, events, the cross-Service "one person, one moment" check), booking correctness (double-booking is prevented today by serialized write transactions), how many Durable Objects there would be and who owns each (per provider, per person, per Service), queries that read across providers (the admin console, analytics, the public directory and sitemap), moving the existing data (24 providers, 12 appointments) and the production versus staging databases, backups and restore, cost, and lock-in.

## Done when

One option is chosen with reasons, with the owner of each data store named, how booking stays correct, and what happens to cross-provider queries.

## Answer

**Decided 2026-10-27 with the user: move everything to Takeout's synced database.** (The recommendation was to keep Turso and add live signals; the user chose the full move because they want every screen to update live like the Takeout feed. The costs below are accepted.)

- **Offline:** read-only. The app shows what it last loaded; changes wait for a connection. Matches what Zero supports.
- **Live updates:** everywhere, through Zero queries.
- **One Durable Object per deployment:** `wellbeing` gets one, `osteopaths-in` keeps its own. All Services and people in a deployment share it, so the cross-Service "one person, one moment" check stays in one place. Ceiling is 10 GB and about 1,000 requests a second, ample for thousands of people.
- **Booking correctness:** the check-then-insert runs inside a server mutator using `ctx.tx` (raw reads of overlapping appointments, then insert). The Durable Object admits one write session at a time, so two bookings cannot interleave; this is equivalent to `BEGIN IMMEDIATE`. A throw rolls the write back and returns a code in `details` ("slot taken") for the app to show. Do every read and write through `ctx.tx`, never a second Drizzle session. Evidence and unknowns: [booking in a Durable Object](../assets/05-booking-in-durable-object.md). The rollback of the optimistic update is inferred, not read; the prototype ticket proves it.
- **Reports, admin, analytics, directory, sitemap:** plain SQL `+api` endpoints on the same database, not Zero queries (ZQL has no aggregates, group-by or full-text search).
- **Chat:** messages become synced rows; PartyKit is retired. Unread counts and history paging are built on the new tables.
- **Public site (stays on the web stack for now):** profile reads and public booking call the new database through server endpoints, using the same booking guard. How a separate Worker reaches the Durable Object is unconfirmed (service binding to the app's `+api` routes is the simplest).
- **Migration:** one scripted copy. Rehearse on a staging copy, put the old site read-only for a few minutes on switch-over day, run the loader through `tx.mutate` so sync sees the rows, check row counts, repoint. Takeout documents no libSQL import, so the loader is ours.
- **Old database:** deleted right after the checks pass. Before that, keep one exported file of the final Turso data in a safe place (agent's note).
- **Backups:** nightly export to R2 (orez-lite's JSONL export, not wired up in Takeout) plus a recovery endpoint for Cloudflare's 30-day point-in-time history (not exposed by Takeout or orez-lite). Both are unproven here.
- **Existing files** stay on their UploadThing URLs; moving them is optional.

## Costs accepted

Admin and analytics are redesigned, not ported. Booking, backups and the loader are our own work on a young, single-maintainer engine. No rollback after Turso is deleted except the exported file.
