---
type: task
blocked_by: [02]
undermined_by: []
assets: []
---

# DB schema: unique phone index + phoneVerified column

## Question

Following ticket 02's data audit, add to `src/db/schema/user/index.ts`:
- `phoneVerified: integer('phone_verified', { mode: 'boolean' }).default(false).notNull()` — independent of `emailVerified`, per the map's Notes on why the two can't be merged into one enum.
- A unique index on `phone`, shaped per ticket 02's findings (a straightforward unique index if no duplicates/collisions exist, otherwise a partial index or other resolution ticket 02 settled on).

Generate the migration via `npm run db:generate` (drizzle-kit), following this repo's `src/db/migrations/NNNN_description.sql` numbering (check the current max migration number at implementation time — do not assume 0013 is still free). Do **not** touch `emailVerified` or `status` — both explicitly out of scope per the map.

## Done when

The schema change and generated migration exist, `npx tsc --noEmit` shows no new errors, and the migration is flagged (per this repo's established convention, see e.g. ticket 01 of the `multi-service-platform-impl` map) as needing human sign-off before being applied to the live database.

## Answer

`src/db/schema/user/index.ts`: added `phoneVerified: integer('phone_verified', { mode: 'boolean' }).default(false).notNull()`, and made `phone` `.unique()` (a plain unique index, not partial — SQLite treats multiple `NULL`s as non-colliding under a `UNIQUE` constraint, so this is safe for a nullable column with zero live duplicates per ticket 02). Neither `emailVerified` nor `status` were touched.

Generated via `npm run db:generate` (temporarily pointed at a dummy `DATABASE_URL`/`DATABASE_AUTH_TOKEN` — `generate` diffs the schema against its own local snapshot metadata, not a live connection, so no real DB was touched).

**Hit the same migration-numbering drift this repo's `multi-service-platform-impl` map's ticket 01 already documented**: drizzle-kit's own journal (`meta/_journal.json`) only knows about 2 prior migrations, so it generated the new file as `0002_user_phone_verification.sql` even though the folder's real hand-authored sequence runs through `0012`. Fixed the same way that prior ticket did: renamed the file to `0013_user_phone_verification.sql` (the real next number) and updated the journal entry's `tag` to match, keeping `idx` sequential. Left `meta/0002_snapshot.json` at its drizzle-assigned name — snapshot files are keyed by sequential `idx`, not by the human-readable tag, so renaming it would have broken drizzle-kit's own lookup.

Generated SQL (`src/db/migrations/0013_user_phone_verification.sql`):
```sql
ALTER TABLE `user` ADD `phone_verified` integer DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `user_phone_unique` ON `user` (`phone`);
```

`npx tsc --noEmit`: baseline unchanged at 59 (verified via stash - the one error touching this file, an unrelated unused `sql` import, is pre-existing). Full suite: 183/183 passing.

**Needs human sign-off before ever touching the live database** — no migration was applied by this work, per this repo's established convention for schema changes.
