# Resolve duplicate 0019 migration numbering

Type: task
Status: resolved

## Question

`src/db/migrations/` contains two `0019_*` migrations (`0019_amazing_wilson_fisk.sql`, `0019_wonderful_living_mummy.sql`). Determine whether the journal (`meta/_journal.json`) is consistent, whether both have been applied everywhere, and repair the numbering/journal so `npm run db:generate` produces a clean next migration.

Must land before any ticket that adds schema (profile photo migration in particular).

Resolution records what was done and the resulting migration state later tickets depend on.

## Answer

This repo is no longer using Drizzle migrations as the primary workflow. Schema changes will be applied directly with `npm run db:push`, so the duplicate migration numbering issue is superseded by the direct-push approach.

Future database changes should be pushed directly to the live database rather than generated into migration files. Any existing migration files under `src/lib/server/db/migrations` are treated as legacy artifacts rather than the source of truth.
