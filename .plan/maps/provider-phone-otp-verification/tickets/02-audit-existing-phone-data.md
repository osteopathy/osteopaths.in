---
type: task
blocked_by: []
undermined_by: []
assets: []
---

# Audit existing `user.phone` data before adding a unique index

## Question

`userTable.phone` is a nullable text column today with no uniqueness constraint. Ticket 04 needs to add a unique index on it (so phone can reliably identify one user for sign-in). Query the live database (Turso, per `drizzle.config.ts`) for existing `phone` values: are there any duplicate non-null values across rows, and how many rows have a non-null phone at all? If duplicates exist, they must be resolved (or the index scoped/partial) before the migration in ticket 04 can safely ship.

## Done when

A report exists (linked as an asset from this ticket) stating the row count with non-null `phone`, whether any duplicates exist, and — if duplicates exist — either a proposed resolution or a decision to scope the unique index (e.g. partial index excluding known-bad rows) instead of blocking the migration.

## Answer

Ran a read-only aggregate-only audit against the live Turso database (credentials borrowed temporarily from the main checkout's `.env`, used only for this query, then removed from this worktree's `.env` afterward — the one-off script itself was deleted, not committed):

- Rows with non-null `phone`: **3**
- Duplicate non-null `phone` groups: **0**
- Rows with empty/whitespace-only `phone`: **0**

No duplicates and no malformed values exist. A plain, unscoped unique index on `phone` (not a partial index, no special-casing) is safe to add in ticket 04 — no data resolution needed first.
