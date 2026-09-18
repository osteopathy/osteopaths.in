---
type: task
blocked_by: []
undermined_by: []
assets: []
---

# Implement the Service admin workflow

## Question

Build the admin console's Service create/edit/activate/retire/deactivate/delete workflow per [Define the Service Admin Workflow](../../multi-service-platform/tickets/01-service-admin-workflow.md)'s answer:

- Add a `status` column to `serviceTable`: `draft | active | retired | deactivated`, defaulting new rows to `draft`.
- "Create a Service" form: `name`, auto-suggested editable `slug`, `description` only. Submission atomically provisions the Service row plus its hidden organization and default team in one action.
- Slug is immutable after creation — no edit path once saved, even though `name` stays editable.
- Service detail area (separate from the creation form): add/edit Specializations (`serviceSpecializationTable`) and Stat definitions (`serviceStatDefinitionTable`) for an existing Service.
- Lifecycle actions: `activate` (`draft`/`retired`/`deactivated` → `active`), `retire` (`active` → `retired`, blocks new onboarding only, existing providers untouched), `deactivate` (→ `deactivated`, cascades to unlist every provider under the Service from public/directory view, blocks new onboarding, preserves all data). Both are reversible back to `active`.
- Hard delete: offered only while a Service has zero providers and zero onboarding applications; removes the row and its empty org/Specializations/Stat-definitions. The instant either count is nonzero, only `retired`/`deactivated` remain.
- Every create/edit/activate/retire/deactivate/delete action is audited (actor, target, reason where high-impact, before/after state), per `platform-admin-console`'s existing audit contract.

## Done when

A platform admin can create a new Service end to end (e.g. stand up "photography" alongside osteopathy), author its Specializations and Stat definitions, and move it through `draft → active → retired`/`deactivated` and back, entirely from the admin console. Slug immutability, the zero-usage hard-delete boundary, and audit logging on every mutation are enforced and covered by tests.

## Answer

Built as a new `src/features/admin/services/` area (`server.ts`, `functions.ts`, `lifecycle.ts`, `index.tsx`, `detail.tsx`) and `src/routes/admin/services/` (list+create, `$serviceId` detail), mirroring the existing Users admin area's structure exactly, with a "Services" nav link added to `admin-shell.tsx`. `serviceTable` gained a `status` column (`draft | active | retired | deactivated`, default `draft`); a new, purpose-built `service_audit_log` table (not the heavier unbuilt platform-admin-console audit contract) records one row per mutating action inside the same transaction. `createService` provisions a brand-new dedicated organization + team per Service (never reusing osteopathy's shared "default" org). Slug immutability is enforced structurally — `updateService` accepts only `name`/`description`, no code path can change slug post-creation. `deactivate` cascades to unlist public providers; `retire` leaves existing providers untouched; both reverse back to `active`. Hard delete enforces the zero-provider/zero-application boundary. 178 tests pass, no new typecheck errors.

**One finding from adversarial review, fixed before landing:** `deleteService`'s zero-usage check originally ran outside the deleting transaction (queried module-level `db` instead of the transaction's `tx`), a TOCTOU race that could hard-delete a Service that gained a provider/application mid-check. Fixed by running the check on the same `tx` (BEGIN IMMEDIATE holds the write lock for the check's duration).

**Left open, flagged for a human before applying anything to the live database:** the repo's drizzle-kit migration tracking (`meta/0000_snapshot.json`) was already stale relative to the live DB before this ticket — migrations 0001–0012 were hand-authored `.sql` files never run through `drizzle-kit generate`. Generating this ticket's migration surfaced that drift; the implementation hand-trimmed the generated SQL down to only this ticket's two real changes (`CREATE TABLE service_audit_log`, `ALTER TABLE service ADD status`) and accepted the auto-generated full-state snapshot, which also self-heals drizzle's tracking going forward. **A human should confirm `src/db/migrations/0001_bumpy_prodigy.sql` is safe before running `db:push`/`migrate` against the live database** — no migration was applied by this work.

**Deliberately out of scope, carried to ticket 02:** enforcing "retire/deactivate blocks new onboarding" inside the actual public onboarding submission flow (`onboarding.server.ts`), since that flow is still hardcoded to the osteopathy slug and its multi-service generalization is ticket 02's job, not this one's.
