# Codebase Styleguide

## Destination

A handoff-ready specification for a codebase styleguide that catalogues this repo's reusable client-side and server-side building blocks (Form and its `ResponsiveFormOverlay`/schema-validation plumbing, DataTable, upload and server-function seams) — naming where it lives, what one entry contains, which pieces it covers, how it relates to the existing docs, and how it is kept current.

## Notes

- Domain: shared frontend and server infrastructure for the provider app.
- Consult `CONTEXT.md`, `docs/agents/frontend-development.md`, `src/components/form/PATTERN.md`, and `.github/instructions/frontend-development.instructions.md`.
- Reuse vocabulary already fixed by the frontend-development doc: `components/ui`, `components/form`, feature vertical slices. The styleguide documents that reality, it does not redraw it.
- This map records decisions only. Writing the full styleguide content is downstream; the exemplar entry produced while charting is a prototype to react to, not the deliverable.
- **Status: fully charted.** All ten tickets are resolved and the way to the destination is clear. The next step is a single downstream writing session working to the acceptance contract in [ticket 10](tickets/10-handoff-acceptance.md); no further decision tickets are needed.
- Superseding note: ticket 03's summary below says `PATTERN.md` remains the deep reference. [Ticket 08](tickets/08-relationship-to-existing-docs.md) overrides that — `src/components/form/PATTERN.md` is deleted and entries link to source instead.

## Decisions so far

- [Name the Styleguide's Audience and Job](tickets/01-audience-and-purpose.md) — Agent sessions and contributors; prevents duplicate coding patterns by canonicalizing Form, DataTable, server-function seams, and uploads.
- [Inventory the Reusable Pieces That Exist Today](tickets/02-reusable-piece-inventory.md) — Inventory completed: Form System (10+), Server Seams (all features), FileUpload (3-4), Shared Hooks (3-4 each), Provider-App Layout (all routes). UI Primitives and feature-owned logic are excluded.
- [Decide Where the Styleguide Lives and What Form It Takes](tickets/03-artifact-location-and-format.md) — Single markdown file at `docs/styleguide.md` with clean, concise entries; discovered via README and AGENTS; PATTERN.md remains the deep reference.
- [Define the Anatomy of One Styleguide Entry](tickets/04-entry-anatomy.md) — What | When to use | When NOT to use | Import path | Minimal example | Key props/contract | Real caller link. Excluded: deep implementation, testing, advanced edge cases.
- [Draft an Exemplar Entry for Form and ResponsiveFormOverlay](tickets/05-exemplar-entry-prototype.md) — The anatomy survives the hardest case as two entries, not one; `When NOT to use` becomes mandatory, `Key props` widens to `Key props/contract`, the example line budget is dropped, and a caller link may point at a slice.
- [Set the Inclusion Bar and the Covered Set](tickets/06-inclusion-bar-and-coverage.md) — Two or more callers in two or more distinct feature slices; eight entries ship in v1; vendored `components/ui`, feature-owned logic, and single-caller pieces (DataTable, FileUpload, `use-mobile`, Stepper) are excluded; the PR reviewer decides, default exclude.
- [Decide How Server-Side Seams Are Documented](tickets/07-server-side-coverage.md) — Server material stays regular entries with two section substitutions; one end-to-end trace of `provider-app/clients` create sits after the entries; the client/server error-mapping contract lives only in the `useFormServerMutation` entry.
- [Resolve Overlap With the Existing Docs](tickets/08-relationship-to-existing-docs.md) — A rule lives where the reader with that question arrives; 30 topics each get exactly one home; `src/components/form/PATTERN.md` is deleted, the `.github` instructions file is emptied to frontmatter plus a pointer, and the frontend-development doc keeps ownership rules and links forward.
- [Decide How the Styleguide Stays True](tickets/09-freshness-and-maintenance.md) — Contract changes update the entry in the same PR, enforced by one line on the existing review checklist; one vitest link-and-export resolver test at `src/components/form/styleguide-links.test.ts`; entries may not carry caller counts, prop tables, pasted types, line numbers, or dates.
- [Define Handoff Acceptance for Writing the Styleguide](tickets/10-handoff-acceptance.md) — One PR delivering `docs/styleguide.md` (eight entries plus the walkthrough), the doc edits and deletions, README/AGENTS discovery links, and the vitest check; each with a runnable acceptance check and eleven explicit non-goals.

## Not yet specified

Nothing. Every open question below was resolved while charting:

- Live/rendered examples (a component gallery route) — **ruled out.** Ticket 03 fixed a single markdown file, and ticket 10 non-goal 3 forbids any live-preview surface.
- Design tokens, theming, and Tailwind conventions — **ruled out.** They are not pieces with callers, so they fail ticket 06's inclusion test; ticket 10 non-goal 4 keeps them out.
- Non-UI shared utilities (`src/lib`, `src/hooks`) — **answered by measurement** in ticket 06: none clear the bar. `lib/utils.ts` and `lib/auth.ts` are ambient, `lib/geo.ts` has one feature, and every shared hook has a single internal caller.
- Automated freshness check in CI — **answered** by ticket 09 §3: one vitest link-and-export test running under `npm test`. No CI workflow is created; the repo has none, and the check rides `npm test` if one is ever added.

## Out of scope

<!-- Work ruled beyond the destination; closed, never graduates. -->
