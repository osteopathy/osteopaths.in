# Canonical Codebase Patterns

## Destination

A handoff-ready specification that closes the gap between what this repo's docs say its patterns are and what its code actually does — resolving each verified pattern gap to either a **named canonical variant with its documented home** or a **mechanical check that fails when the pattern is bypassed**, so a coding agent that reads the docs and a coding agent that copies a neighbouring file arrive at the same answer. The deliverable is the decisions, not the refactor: an implementation map executes them afterwards.

## Notes

- **Domain: engineering patterns, not product domain.** `CONTEXT.md` is a product glossary and must stay devoid of implementation detail — pattern names never go in it. Canonical rules live in `docs/styleguide.md` and `docs/agents/**`; ticket 01 fixes exactly which.
- **Only two levers are permitted** for resolving a gap, decided at charting: (a) pick one existing variant as canonical, document it, and convert stragglers lazily; (b) add a mechanical check. Inventing a new abstraction from scratch and writing an advisory convention with no canonical variant and no check are both **out of scope** — a gap that can be closed by neither belongs in Not yet specified, not resolved by invention.
- **This map amends the `codebase-styleguide` inclusion bar**, deliberately and in writing. That map set the bar at two or more callers in two or more distinct feature slices and explicitly excluded design tokens, Tailwind conventions and `src/lib`/`src/hooks` utilities as "not pieces with callers". That bar was written to keep a *descriptive* catalogue honest; a *missing* pattern fails it on day one. Ticket 01 records the amendment's exact wording and limits so the original rule is not silently eroded.
- **This map absorbs [Codebase Health Check](../codebase-health-check/map.md)'s three unexecuted remediation workstreams** — route-auth contract, query-key and invalidation boundaries, contract tests — and **re-decides** rather than executes them. They predate the multi-Service migration, which already parameterized the provider guard and moved every route under `/$service`, so their text is stale. Tickets 04, 07 and 11 carry them.
- Related and **not** to be reopened: [Codebase Styleguide](../codebase-styleguide/map.md) is fully resolved and shipped `docs/styleguide.md`. Its job is describing pieces that already have callers. This map's job is the opposite: prescribing where no single pattern exists. Do not re-litigate its entry anatomy, its freshness rule, or its excluded set except through ticket 01's stated amendment.
- Consult `docs/styleguide.md`, `docs/agents/frontend-development.md`, `docs/agents/issue-tracker.md`, and call the Skill tool for `grilling` and `domain-modeling` on any decision ticket.
- **This map records decisions only.** No ticket may refactor call sites; that is the downstream implementation map's work. Ticket 06 is the one exception and is a documentation correction, not a refactor.

### Verified evidence (measured 2026-09-26; do not re-survey)

| Gap | Measurement |
|---|---|
| Documented dynamic `#/db` import is the minority | **24** files top-level `import { db }` vs **7** dynamic |
| `docs/styleguide.md` is factually wrong about the provider guard | Real signature `requireOsteopathyProvider(headers, serviceSlug)`; doc shows `(headers)` at lines 476, 503, 536, 625 and quotes a message the code no longer throws |
| No session-only guard exists | 3 differently-named local helpers do the identical 4-line check |
| `serviceSlugSchema` copy-pasted | **9** independent definitions of the same one-liner |
| No brand token layer | **660** brand hex literals across **11** files; **0** `--brand` tokens in `src/styles.css` |
| No shared loading/empty component | **52** files with a hand-rolled inline `Loading` literal |
| Route boundaries barely adopted | **2** of **19** routes with a `loader:` set a `pendingComponent` |
| `DataTable` near-unused | **1** importer outside its own directory |
| provider-app CRUD largely untested | **10** slices with `server.ts`, **2** with `server.test.ts` |
| Route registration rule bypassed at scale | `$service/onboarding.tsx` **536** lines, `$service/about.tsx` **397**, `sign-in.tsx` **279** |
| `isFieldGroup` tripled with divergent semantics | Exported from `src/components/form/fields.tsx:7`; independently redefined at `onboarding-overrides.ts:54` and `onboarding-navigation.ts:7`, which test `!("type" in value)` where the canonical one tests `typeof type !== "string"` — they disagree on `{ type: undefined }` |

Reported by survey but **not independently verified**, so any ticket relying on these must measure first: three incompatible list-result shapes with duplicated pagination clamp math; a query-key factory only for provider-app while admin hand-writes 20+ raw key literals; 342 `throw new Error(string)` sites with three stray one-off error classes; `writeAuditLog` forked across two files; four or five competing `.validator()` idioms, two of which validate nothing.

### The case study worth reading first

`src/routes/$service/onboarding.tsx` went from **342** lines (Aug 1, `eb362cf`) to **536** today. Recent work extracted its pure helpers into proper feature modules — the documented, correct move — and the file still doubled its in-component state (8 → 17 hook calls), and the extraction itself duplicated `isFieldGroup` twice with divergent semantics rather than importing the one the Form system already exports. The lesson this map is built on: the failure was **discoverability, not discipline**. A careful author doing the right thing still could not find the existing primitive.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

## Not yet specified

- **Audit logging as an expected pattern.** `writeAuditLog` appears to be forked across `admin/services/server.ts` and `admin/services/community.server.ts`, and no other slice writes an audit trail despite obvious "who changed this" needs (client merges, appointment status transitions). Unverified, and there is no policy to canonicalize against yet, so it cannot be ticketed under this map's two levers until someone decides whether an audit trail is expected outside admin at all.
- **Soft-delete and archive representation.** At least three tables solve "archive" three ways (a `status: "archived"` enum value versus boolean/timestamp columns). Not surveyed in depth; sharpen to a ticket once ticket 07's data-shape work establishes whether column conventions are in this map's remit.
- **Realtime channel wiring.** `client.ts` and `partykit.ts` are invented, undocumented filenames in the inbox and service-community slices. Whether these graduate depends on ticket 03's answer about the `functions.ts`/`server.ts` seam covering non-request transports.

## Out of scope

- **Executing any of it.** Converting call sites, writing the shared modules, and landing the checks belong to a downstream implementation map. This map decides; ticket 12 defines what that map receives.
- **Inventing new abstractions, and advisory-only conventions.** Ruled out at charting when the permitted levers were fixed; see Notes. A gap closable by neither lever goes to Not yet specified.
- **Reopening `codebase-styleguide`'s settled decisions** — entry anatomy, the freshness check, the covered set — except through ticket 01's explicit, written amendment to its inclusion bar.
- **CI infrastructure.** The repo has no CI workflow and `codebase-styleguide` ticket 09 already settled that checks ride `npm test`. Any mechanical check this map decides on must run under `npm test`.
- **Product and feature work**, including the multi-Service and phone-OTP branches themselves. Pattern gaps those branches exposed are in scope; their features are not.
