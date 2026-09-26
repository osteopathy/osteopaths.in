---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Canonicalize the Test Harness and Decide Contract Coverage

## Question

An agent asked to add a test for a slice has four incompatible precedents and no shared fixture, so it writes a fifth harness by hand. `src/test-support/` contains exactly one helper (`extract-sql-params.ts`) with a single caller.

The four observed shapes, per survey — **verify before deciding**:

1. Ad hoc inline `vi.mock("#/db", () => ({ ... }))` with a hand-built chain, e.g. `osteopathy/provider-profile.server.test.ts`.
2. `vi.hoisted(() => { ... fakeDb ... })` building a mockable chain object — used by at least four files (`admin/services/applications.server.test.ts`, `admin/services/community.server.test.ts`, `services/directory.server.test.ts`, `service-community/server.test.ts`), each re-implementing its own shape independently despite near-identical needs.
3. A real `better-sqlite3` in-memory database, used only for migration tests.
4. No database at all — pure-function tests on extracted logic. Note two misleading filenames here: `provider-app/appointments/server.test.ts` imports `./offering-selection`, not `./server`, and `locations/server.test.ts` imports `./validation`, not `./server`.

Measured coverage (verified 2026-09-26): **10** provider-app slices have a `server.ts`; **2** have a `server.test.ts`. So the majority of the app's CRUD persistence is untested, and two of the files that look like coverage are not.

**The decisions:**

- **Which harness is canonical**, and does a shared `fakeDb` factory live in `src/test-support/`? Four files needing the identical `db.query.*.findFirst` / `insert` / `update` mock shape is the duplication argument; the counter-argument is that a shared mock factory couples tests to each other. Decide, and note that promoting one of the four existing shapes is within this map's levers while designing a new harness is not.
- **What is tested at which seam?** No test anywhere exercises a slice's `functions.ts` handler or its `.validator(schema)` step. That means the styleguide's documented error-mapping contract — validator issues carrying dotted paths so errors land on form fields, which `useFormServerMutation` depends on — has **no coverage at the seam where it is specified**. Given tickets 03 and 08 are deciding that boundary, is the transport seam where contract tests belong?
- **Is coverage a pattern question at all?** Eight untested slices is a gap in *discipline*, not in *pattern* — there is a clear way to write the test, nobody wrote it. Be honest about whether that belongs on this map or is simply backlog, and if the latter, say so and let it move to Out of scope.

**This ticket absorbs [Codebase Health Check](../../codebase-health-check/map.md) workstream 3**, which called for contract tests around provider-auth redirection, mutation invalidation behaviour, and inbox reconnect and authorization-failure paths, while keeping the migration tests intact. Re-decide rather than execute: the provider-auth surface changed shape in the multi-Service migration, and ticket 04 is re-deciding the guard family those tests would assert against.

## Done when

One canonical harness is named, promoted from an existing variant, with a verdict on whether a shared fixture lives in `src/test-support/`. The seam at which contract tests belong is decided, explicitly covering the untested validator-to-field error-mapping contract. The two misleadingly named test files are noted for correction. Health-check workstream 3 is re-decided against the post-migration auth shape. The question of whether untested slices are a pattern gap or backlog is answered either way, with the gap relocated if the answer is backlog.
