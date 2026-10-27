# Booking atomicity, raw SQL and import in the Takeout Durable Object

Sources read locally: clone of https://github.com/tamagui/takeout2 (shallow, HEAD at research time), plus the npm tarballs
`orez-lite@0.16.20` (the repo pins `0.16.19-canary.1790679335417`, same lineage), `orez-sync-executor@0.16.20` (pulled in by orez-lite) and
`on-zero@0.16.20`. Paths below are relative to those. Labels: CONFIRMED = read in code or docs, INFERRED = follows from code/Cloudflare behaviour
but not run, UNKNOWN = not found.

## 1. Atomic check-then-insert inside a mutator

- CONFIRMED: Mutators are `mutations(model, permissions, {name: async (ctx, args) => ...})` (takeout2 `data/post/mutations.ts`). `ctx.tx` is Zero's
  server `Transaction`. The server version is built in `orez-sync-executor/dist/transaction.js` (`createServerTransaction`) and exposes:
  `tx.mutate.<table>.insert/update/upsert/delete`, `tx.run(zqlQuery)`, and `tx.dbTransaction.query(sql, args)` (raw SELECT).
  It also exposes `tx.dbTransaction.wrappedTransaction`, which is the underlying `ApplicationTransaction` with `exec(sql, params)`, `query`, `queryAst`
  (`orez-sync-executor/dist/types.d.ts` lines 51-54). So a mutator can read arbitrary SQL, and write raw SQL, in the same transaction as the insert.
  Drizzle is not in the mutator path: `database/db.ts` builds a Drizzle client over `transactionProvider`, which opens its own session, so
  `db.select()` inside a mutator would be a separate session. Use `tx.dbTransaction` for in-transaction checks. (INFERRED for the separate-session part.)
- CONFIRMED: Atomicity unit. In `orez-sync-executor/dist/executor.js` (lines ~196-260) each pushed mutation runs inside one
  `database.transaction(...)`: ledger preflight, the mutator, then `writeSet.commit`. A thrown error rolls the whole thing back.
- CONFIRMED: Serialization. `ZeroDO` (`orez-lite/dist/cf-do/worker.js`, exported by takeout2 as `ZeroSqlDO` in `scripts/cloudflare/app-worker.js`)
  keeps a single `applicationSqlWriter` slot and an ordered queue (`canAdmitApplicationSqlSession`, `[APPLICATION_SQL_ACQUIRE]`, lines ~1550-1660).
  A write session is admitted only when no writer and no readers are active; readers wait for the writer; a waiter times out after 30 s
  (`APPLICATION_SQL_TURN_WAIT_MS`, error "timed out acquiring the application SQLite session"). Two concurrent bookings therefore cannot interleave:
  the second one's check runs after the first has committed. This is the same guarantee as `BEGIN IMMEDIATE`, and stronger in that readers are
  blocked too while a writer is open.
- CONFIRMED: There is no `BEGIN`/`SAVEPOINT` to write. The DO rejects transaction-control SQL: `TRANSACTION_CONTROL_SQL` in `worker.js` line 27/135
  throws "transaction SQL is owned by ZeroDO". Cloudflare says the same for `sql.exec` (https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/).
  The session is the transaction.
- CONFIRMED: "Nested transactions rejected" is documented only for the local Node adapter (`orez-lite` README: "nested transactions through the same
  factory reject immediately"). That means one mutator must not open a second `transactionProvider(...)`/`db.transaction` while inside `ctx.tx`.
  Do all reads and writes through `ctx.tx`. On the Cloudflare path a second session from inside a held write session would wait for the writer slot
  held by the first and hit the 30 s timeout (INFERRED from the queue code: a deadlock, not a clean error).
- CONFIRMED (important caveat): Rollback is not SQLite `ROLLBACK`. The DO applies writes eagerly and undoes a failed session by replaying row
  before-images from a durable journal (`tx-journal.js` header comment; `closeApplicationSqlSession`). Statements run through `tx.mutate` carry
  table metadata and are journalled by row. A raw `exec` has no metadata (`applicationSqlTrack(undefined)`), and the file says unknown writes "fall back
  to a first-write table snapshot". So raw writes still roll back, but at snapshot cost. (INFERRED: cost and exact behaviour for a bookings table.)
  Prefer `tx.mutate.appointment.insert` for the write and `tx.dbTransaction.query` for the checks; this keeps the sync/CDC feed correct too. A raw
  `exec` write to a synced table may not be pushed to clients as a change (UNKNOWN, not tested).
- Mapping to our rule: check provider overlap, check person-overlap across Services (a second SELECT on the same table, or by person id), then
  `tx.mutate.appointment.insert`. If a check finds a clash, `throw`. Both checks and the insert share one write session.
- INFERRED: Time cost. Each `tx.query` is an RPC hop worker to DO only if the app worker and DO are separate. In takeout2 the DO class lives in
  the app worker itself, but the call still goes through the session RPC target (`ApplicationSqlSessionTarget`), so expect one round trip per statement.

## 2. Plain HTTP endpoints running raw SQL against the same DO

- CONFIRMED: The app is a One (Vite) app. API routes are files such as `app/api/zero/push+api.tsx` exporting `POST: Endpoint`, so we can add
  `app/api/admin/stats+api.ts`, a sitemap route, a public booking route, etc. They run in the same worker as the DO class.
- CONFIRMED: How an API route reaches SQL. `database/applicationSql.ts` calls a global `__soot_cf_application_sql_client('singleton').transaction(...)`.
  `db` (Drizzle, `database/db.ts`) and `transactionProvider` both sit on it. `transactionProvider((executor) => executor.query(sql, params))` is raw SQL;
  `db.select()...` is Drizzle. Both run as an ordinary write/read session through the same queue as mutators, so an admin report waits behind an
  open booking and vice versa.
- CONFIRMED: Underlying client API: `createApplicationSqlClient(env.ZERO_SQL_DO, namespace)` in `orez-lite/dist/cf-do/application-sql.js` gives
  `query(sql)` (single read, one call), `exec`, `transaction(...)`, `readTransaction(...)`. The DO id is `idFromName(namespace)`, namespace `'singleton'`.
- CONFIRMED: `wrangler.jsonc` in takeout2 binds `ZERO_SQL_DO` -> class `ZeroSqlDO`, migration `new_sqlite_classes: ["ZeroSqlDO"]`. A separate Rust
  sync worker `<name>-sync` is attached as service binding `SYNC` (`scripts/deploy-cloudflare.ts` lines 60-61).
- Other Workers (a separate public-site worker): INFERRED/standard Cloudflare. Add a `durable_objects.bindings` entry with `script_name` pointing at
  the app worker and use `createApplicationSqlClient` (exported from `orez-lite/dist/cf-do/worker.js`) or call an HTTP endpoint on the app
  via a service binding. Not documented by takeout2 or orez-lite README. The simplest and safest route is the second: the public site calls an
  app `+api` route (service binding or HTTPS), which keeps all SQL and the booking mutator in one codebase. UNKNOWN: whether orez-lite supports
  a second worker holding the DO binding without extra setup.
- CONFIRMED extras: `createOrezDataWorker({routes})` (`lite-data-worker.js`) lets a data worker add custom routes with `context.applicationSql()`;
  `GET /<ns>/_orez/status` (admin token) reports queue depth and write-grant wait p50/p99; `/_orez/schema-status`, `/_orez/schema/migrate`.
  takeout2 does not use `createOrezDataWorker`; it uses the app worker plus a sync worker (`scripts/cloudflare/app-worker.js`). UNKNOWN whether those
  `_orez` routes are exposed in the takeout2 deploy.
- Caveat for analytics/sitemap: reads are queued behind writes and one DO is one thread. Fine for a small booking app; cache sitemap output.

## 3. Importing an existing libSQL/SQLite dataset

- CONFIRMED: No documented libSQL/SQLite import path in takeout2 (`README.md`, `docs/*.mdx`, `AGENTS.md` mention none). Schema comes from Drizzle
  migrations applied at start (`database/migrate.ts`, `database/migrations/*/migration.sql`, plus `database/seed.ts`).
- CONFIRMED: orez-lite has a namespace backup/restore: `POST /<ns>/_orez/backup/export`, `POST .../_orez/backup/restore?confirm=<ns>` with body
  `{key, replace?}`, format `orez-backup-v2` (JSONL chunks to R2, `namespace-backup.js`, `lite-data-worker.js` lines 591, 805-850). Restore refuses a
  non-empty target unless `replace: true`, and reruns schema. This is configured through `createOrezDataWorker({backup})`, which takeout2 does not
  use (UNKNOWN if it can be wired into the takeout2 app worker; no `backup` reference found in takeout2).
- INFERRED practical import: (a) deploy the Drizzle schema, (b) write a one-off `+api` route or script that streams rows from Turso and calls
  `tx.dbTransaction.wrappedTransaction.exec("INSERT ...")` in batches (`execMany` exists on the session), (c) verify counts and the overlap invariant.
  Rows written by raw `exec` may skip sync change tracking; insert through `tx.mutate` (or use `execMany` with table metadata) so clients see them
  (INFERRED from `applicationSqlTrack`). Check that the Zero sync worker does a fresh snapshot after the bulk load (UNKNOWN).
  Table/column names would have to match the Drizzle schema (`database/schema.ts`); the `drizzle-zero` config derives the sync schema from it.
- CONFIRMED: Point-in-time recovery exists in Cloudflare for SQLite-backed DOs: `ctx.storage.getCurrentBookmark()`, `getBookmarkForTime(ts)`,
  `onNextSessionRestoreBookmark(bookmark)`, 30-day window, whole DB, not available in local dev
  (https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/, page last updated Sep 21 2026). takeout2/orez-lite do not expose it as a route;
  we would need to add our own admin endpoint that calls it on the DO, which means a method on the DO class (UNKNOWN: whether `ZeroDO` can be subclassed;
  the README says "consumers never subclass Orez internals"). Fallback: the orez backup export to R2.

## 4. Mutator failure and the client

- CONFIRMED: A server mutator that throws is turned into an application error (`toApplicationError` in `orez-sync-executor/dist/executor.js` lines 65-87;
  comment: the write rolls back, the client gets an app result, the ledger advances so the client does not retry forever). Any `Error` becomes
  `MutationApplicationError` with `message` and optional `details` (JSON-safe `details` property wins, else `{name}` for named errors). The row changes
  of that mutation are rolled back, then the mutation id is recorded as processed in a separate transaction (lines ~270-285).
- CONFIRMED: Push response for that mutation is `{error: 'app', message, details?}` (executor.js ~285). So for "slot already taken" throw
  `Object.assign(new Error('SLOT_TAKEN'), {details: {code: 'slot_taken'}})` and read `details` on the client.
- CONFIRMED: Exceptions that are not application errors: `MutationRetryError` (HTTP 429 with `retryAfterMs`, mutation is not consumed),
  request errors (400/403), write-set errors, and ledger/database failures outside the mutator, which propagate and fail the push request.
  Our push route (`app/api/zero/push+api.tsx`) catches anything uncaught and returns 500 "internal error".
- CONFIRMED: `on-zero` `server.ts` lines ~358-368 wraps permission/validation errors (`PermissionError`, `ValiError`) as `MutationApplicationError` too.
  A `validateMutation` hook (see `data/zero-server.ts`) is another place to refuse a write.
- INFERRED (Zero client behaviour, not re-read here): the client runs the same mutator optimistically, the server result `{error:'app'}` makes Zero
  drop the optimistic change on the next sync/rebase, and the mutator call's `.server` promise resolves with an error result (it does not reject). The
  UI must read that result to show "slot taken". Needs to be verified against Zero docs (https://zero.rocicorp.dev/docs/mutators) and a test.
- CONFIRMED trap: the client-side copy of the mutator runs against local data only. It cannot see other people's bookings that have not synced, so
  the check is advisory on the client and authoritative on the server. Server-only checks need `ctx.environment === 'server'` (field exists in
  `MutatorContext`, `on-zero/src/types.ts`) or a server-only branch; otherwise the client may reject a valid booking on stale data, or accept and be rolled back.

## Answers in one line each

1. Yes for atomic check-then-insert (single writer queue + session = transaction; use `ctx.tx.dbTransaction.query` and `tx.mutate`). No BEGIN/SAVEPOINT; no
   second transaction inside the mutator.
2. Yes for HTTP routes in the same worker (`+api` files using `transactionProvider`/Drizzle, raw SQL via `tx.query`). Other workers: needs a DO binding or a
   service-binding call to the app; not documented.
3. No documented libSQL import. Orez has JSONL backup/restore (R2) and Cloudflare has 30-day PITR; a custom loader is the realistic path.
4. App error with message/details; mutation rolled back; ledger advances; client must handle the `.server` error result.
