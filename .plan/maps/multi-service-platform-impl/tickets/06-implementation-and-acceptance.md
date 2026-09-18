---
type: task
blocked_by: [02, 04, 05]
undermined_by: []
assets: []
---

# Implement and verify the multi-Service platform end to end

## Question

With Service admin (01), multi-Service onboarding (02), Service-parameterized routing (03), the community room (04), and the multi-Service directory (05) each shipped as their own slice, verify the full cross-cutting flow works together: a platform admin stands up a second Service from scratch, a User onboards into it, and every surface (routing, directory, community room) reflects that second Service correctly alongside osteopathy.

Acceptance walkthrough:

1. Admin creates a new Service ("photography"), adds Specializations and Stat definitions, and activates it.
2. A User already approved as an osteopathy provider applies to photography; contact fields pre-fill; the application is either manually reviewed or auto-approved per the Service's `applicationReviewMode`, and their osteopathy profile is unaffected throughout.
3. Once approved, the User reaches their photography dashboard at `/photography/*`, distinct from their `/osteopathy/*` dashboard, and lands in the photography Service community room without affecting their osteopathy room membership.
4. `/photography` shows the new provider in its public directory with siloed filters; `/osteopathy` still shows the existing osteopathy directory unaffected; `/` shows both Services listed on the neutral hub, each linking to its own directory.
5. Admin retires, then deactivates photography; onboarding closes, then the directory and providers disappear from discovery, while the existing provider keeps their own dashboard and community room access throughout.

## Done when

The walkthrough above passes end to end against a real (or test) database and PartyKit instance, with automated test coverage for the cross-slice interactions (onboarding → routing → community room → directory → status-driven visibility) that no single ticket's own tests exercise alone. Any integration gap found is fixed here, not deferred.

## Grounding notes (from codebase exploration, before implementation) — scope correction needed

- **No integration/e2e test layer exists in this repo at all.** No Playwright, no `e2e/`/`integration/` directories, and zero test files import the real `#/db`. The entire suite is vitest: pure unit tests on exported functions, or jsdom component tests with `db`/`useServerFn` fully mocked. There is no in-memory-DB or PartyKit test harness to build on.
- **Ticket 01 set the realistic precedent, not a false one to fix later:** its tests (`lifecycle.test.ts`, `index.test.tsx`, `detail.test.tsx`) never hit a real database — `createService`/`deleteService`/`transitionServiceStatus` are untested against actual Drizzle/SQLite execution. Expect tickets 02–05 to follow the same pattern unless they explicitly add a DB harness themselves.
- **PartyKit has zero test coverage anywhere in the repo** (`src/features/inbox/`, `party/`) — ticket 04's community room should be expected to ship the same way unless it explicitly adds coverage.
- **`scripts/seed-default.ts` cannot be reused as-is** — it's fully hardcoded (constants, no CLI args, no `process.argv` handling) to exactly osteopathy + one default org. This ticket needs a **new, parameterized** seed/factory (adapting its transaction pattern) to deterministically stand up a second "photography" Service for the walkthrough.
- **Scope correction for "Done when":** claiming "automated test coverage... against a real (or test) database and PartyKit instance" is not achievable with what exists today without first building that harness as explicit, in-scope work. Pick one before starting this ticket: **(a)** build a minimal in-memory libsql/Drizzle integration harness (and, if feasible, a PartyKit test harness) as this ticket's own first deliverable, then automate the walkthrough on top of it, or **(b)** settle for a manual/scripted acceptance walkthrough against a seeded dev environment and say so explicitly in the ticket's Answer rather than silently falling short of "automated." Do not assume (a) is free — it's real, unscoped infrastructure work this ticket would be introducing to the repo for the first time.
- Unrelated worktrees under `.claude/worktrees/` (`email-mobile-auth-flows-7b29b9`, `native-select-single-select-8eeed6`, `osteopath-sponsorship-page-3258e9`) and `.worktrees/feature-provider-mobile-app` predate this effort — do not touch them; only `multi-service-ticket-03-routing` (and any later ticket worktrees this effort creates) belong to this map.
