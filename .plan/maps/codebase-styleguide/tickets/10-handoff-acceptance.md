---
type: grilling
blocked_by: [05, 07, 08, 09]
---
# Define Handoff Acceptance for Writing the Styleguide

## Question

What must the downstream implementation session produce for this effort to be done, and how is that judged?

## Done when

The specification lists the concrete deliverables (files created, entries written, existing docs edited, discovery links added), the acceptance checks for each, and the explicit non-goals so the writing session does not expand its own scope.

## Answer

The writing session is **one pull request**. It writes `docs/styleguide.md`, edits five existing docs, deletes one, adds one test, and stops. Everything below is either produced or the handoff is not accepted.

### A. Files created

| # | Deliverable | Acceptance check |
|---|---|---|
| A1 | `docs/styleguide.md` exists, single file, no per-piece directory (ticket 03) | `ls docs/styleguide.md`; `ls docs/` shows no `styleguide/` directory |
| A2 | `src/components/form/styleguide-links.test.ts` exists (ticket 09 §3) | `npm test` runs it and reports it by name; it is not skipped |

### B. The eight entries

`docs/styleguide.md` carries exactly the eight entries fixed by ticket 06, in this order, each an `##` heading: **Form**, **ResponsiveFormOverlay**, **useFormServerMutation**, **Form schema authoring**, **Structured field types**, **`createServerFn` transport seam**, **requireOsteopathyProvider**, **ModuleEmptyState**.

Each entry carries all seven sections from ticket 04 as corrected by ticket 05, in order: **What | When to use | When NOT to use | Import path | Minimal example | Key props/contract | Real caller link**. Two substitutions are permitted and only for the transport seam entry (ticket 07 §1): `Import path` → `Where it lives`, and `Key props/contract` → `Contract`.

| # | Deliverable | Acceptance check |
|---|---|---|
| B1 | Exactly eight entries, no ninth | Count `##` entry headings: eight. Reviewer confirms no entry for DataTable, FileUpload, `use-mobile`, Stepper, `lib/geo.ts`, ProviderAppShell, `cn()`, or any `components/ui` primitive (ticket 06 exclusions) |
| B2 | Every entry has all seven sections, none empty | Read each entry; a missing or placeholder `When NOT to use` is a rejection (ticket 05 correction 1) |
| B3 | Every `Minimal example` is trimmed from a real caller, not invented | For each, open the linked caller and confirm the identifiers and prop names appear there. No line-count rule applies (ticket 05 correction 3) |
| B4 | Every `Real caller link` resolves and points at one slice or file | `npm test` (check 3 of ticket 09 §3) |
| B5 | Error mapping is described in exactly one place, the `useFormServerMutation` entry | `grep -c 'formErrors' docs/styleguide.md` — occurrences outside that entry are one-line pointers only, never a restatement of the dotted-path rule (ticket 07 §3) |
| B6 | No banned content | Reviewer checks the ticket 09 §4 list: no caller counts, no full prop tables, no pasted type bodies, no line numbers or SHAs, no dates or "currently"/"recently", no TODOs, no copied upstream shadcn/TanStack docs |

### C. The walkthrough

| # | Deliverable | Acceptance check |
|---|---|---|
| C1 | A final section `## One workflow end to end: creating a client`, placed after all eight entries and before the maintenance note (ticket 07 §2) | Section order read top to bottom |
| C2 | Five numbered steps, one file each: `clients/form.ts` → `clients/editor.tsx` → `clients/index.tsx` → `clients/functions.ts` → `clients/server.ts` | Five steps present, each naming exactly one real path; `npm test` proves all five resolve |
| C3 | It is a trace, not a tutorial: each step links back to the relevant entry rather than restating its contract | Each step contains a link to an entry and no duplicated `Key props/contract` bullet |
| C4 | It does not redraw the layer diagram | It links to `docs/agents/frontend-development.md` `## Data Flow`; no arrow chain in `docs/styleguide.md` |

### D. Existing docs edited or deleted

Every row of ticket 08's 30-row table is executed. The observable consequences:

| # | Deliverable | Acceptance check |
|---|---|---|
| D1 | `src/components/form/PATTERN.md` deleted (ticket 08 correction 1) | `ls src/components/form/PATTERN.md` fails; `grep -rn 'PATTERN.md' . --exclude-dir=.plan --exclude-dir=node_modules --exclude-dir=.git` returns nothing; `npm test` check 5 passes |
| D2 | `.github/instructions/frontend-development.instructions.md` reduced to frontmatter plus a pointer (ticket 08 correction 2) | File exists; `applyTo` frontmatter byte-identical to before; body is one or two lines linking `docs/agents/frontend-development.md` and `docs/styleguide.md`; all ten original bullets gone |
| D3 | `docs/agents/frontend-development.md` keeps `## Ownership`, `## Reuse` (principle only), `## Data Flow`, `## Checklist`; `## Form Use Cases` collapses to a one-line pointer | Rows 1, 5, 7, 20, 21 text still present; row 9 states the principle with no numeric threshold; `## Form Use Cases` is one line and a link |
| D4 | `## Checklist` rewritten as an index: moved rules become pointers, mobile ergonomics folded into one line carrying 44px and safe-area (rows 22, 23) | Read the checklist; each line is either a pointer or a rule with no other home |
| D5 | Freshness line added to `## Checklist` (ticket 09 §2), verbatim: "If this change alters a shared piece's public contract, its `docs/styleguide.md` entry is updated in this change. Run `npm test`." | `grep -n 'updated in this change' docs/agents/frontend-development.md` |
| D6 | `README.md` sections `## Routing`, `## API Routes`, `## Data Fetching`, `## Server Functions` deleted (rows 26, 28); setup/run/build/test/DB/auth/Shadcn sections untouched (row 27) | `grep -n '^#' README.md` shows the four gone and the rest byte-identical |
| D7 | `CONTEXT.md` unchanged; no glossary in the styleguide (row 24) | `git diff --stat CONTEXT.md` empty; no domain-term definitions in `docs/styleguide.md` |
| D8 | No rule stated in two places | Reviewer spot-checks the three near-misses named in ticket 08: FE `## Reuse` vs the inclusion test, `## Data Flow` vs the walkthrough, `## Checklist` vs the entries. Each must read as a pointer |

### E. Discovery links

| # | Deliverable | Acceptance check |
|---|---|---|
| E1 | `AGENTS.md` gains `### Codebase styleguide` — one line and a path to `docs/styleguide.md`, zero rules (ticket 08 row 25) | Section present and one sentence long |
| E2 | `AGENTS.md` `### Frontend development` reduced to a bare link, prose rules deleted (row 4) | Section is a pointer; the route-registration rule appears only in the FE doc |
| E3 | `README.md` links `docs/styleguide.md` (ticket 03) | `grep -n 'styleguide' README.md` |

### F. The automated check

`src/components/form/styleguide-links.test.ts` asserts exactly the five checks in ticket 09 §3 and nothing more: (1) `Import path`/`Where it lives` paths resolve after `#/` → `src/` mapping, (2) claimed symbols are really exported, (3) `Real caller link` and walkthrough paths resolve, (4) all relative markdown links resolve, (5) `PATTERN.md` is gone and unlinked.

| # | Deliverable | Acceptance check |
|---|---|---|
| F1 | `npm test` passes | Run it; green |
| F2 | The check actually fails on drift | Temporarily rename one file named in an `Import path`; `npm test` fails. Revert |
| F3 | Nothing beyond the five checks | Read the test: no prose assertions, no compile checks, no caller-count assertions |

### The whole-handoff check

A reviewer runs `npm test`, opens `docs/styleguide.md`, and confirms: eight entries, seven sections each, one walkthrough, no dead links, `PATTERN.md` gone, and a rule change touches exactly one file. If all hold, the effort is done and this map closes.

### Non-goals

The writing session must not:

1. **Add a ninth entry.** The covered set is closed by ticket 06. A newly noticed piece is a follow-up ticket, not scope.
2. **Re-measure caller counts or relitigate exclusions.** Counts were verified and live in ticket 06; DataTable, FileUpload, `use-mobile`, Stepper, `lib/geo.ts`, and ProviderAppShell stay out.
3. **Build a component gallery, a rendered example route, or any live-preview surface.** Markdown and fenced code only.
4. **Document design tokens, theming, or Tailwind conventions.** Not in the covered set.
5. **Add a CI workflow.** The repo has no `.github/workflows/` and this session does not create one (ticket 09 §2). The vitest check rides `npm test`.
6. **Refactor source code.** Docs, one new test, and deletions only. If an entry is awkward to write because the code is awkward, that is a finding to report, not a licence to change `src/`.
7. **Extend the walkthrough beyond creating a client**, or add a second one.
8. **Write ADRs or create `docs/adr/`.** Noted as absent in ticket 08 row 30 and left absent.
9. **Restructure `docs/agents/frontend-development.md` beyond the moves in ticket 08.** Sections marked STAY keep their text.
10. **Touch `CONTEXT.md`, `docs/agents/issue-tracker.md`, or `docs/agents/domain.md`.**
11. **Reopen decisions in tickets 01–09.** Disagreement is reported back, not resolved by writing something else.
