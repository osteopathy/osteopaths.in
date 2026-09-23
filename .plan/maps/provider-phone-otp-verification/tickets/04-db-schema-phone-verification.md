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
