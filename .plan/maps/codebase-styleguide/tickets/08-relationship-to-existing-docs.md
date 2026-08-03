---
type: grilling
blocked_by: [03, 06, 07]
---
# Resolve Overlap With the Existing Docs

## Question

What happens to the content already in `docs/agents/frontend-development.md`, `src/components/form/PATTERN.md`, `CONTEXT.md`, and `.github/instructions/frontend-development.instructions.md` once the styleguide exists?

## Done when

The specification assigns each overlapping topic exactly one home, states which existing text moves, which stays and gets linked, and which is deleted; no rule ends up stated in two places.

## Answer

Every overlapping topic below was found by reading the six docs in full on 2026-08-03. Section names are quoted verbatim from those files.

### The rule that decides every row

**A rule lives where a reader with that question arrives.** Three arrival questions, three homes:

- *"Where does my code go, and who owns it?"* → `docs/agents/frontend-development.md`.
- *"How do I use the piece that already exists?"* → `docs/styleguide.md`.
- *"What does this word mean?"* → `CONTEXT.md`.

Nothing else may state a rule. `AGENTS.md`, `README.md`, and `.github/instructions/frontend-development.instructions.md` become pointer surfaces.

### Topic-by-topic assignment

| # | Topic | Source file → section | Verdict | Home after |
|---|---|---|---|---|
| 1 | Route files are registration-only | `docs/agents/frontend-development.md` → `## Ownership` | STAY+LINK | FE doc `## Ownership` |
| 2 | Same rule, restated | `src/components/form/PATTERN.md` → `## Default Pattern` step 6 | DELETE | — |
| 3 | Same rule, restated | `.github/instructions/frontend-development.instructions.md` → bullet 1 | DELETE | — |
| 4 | Same rule, restated | `AGENTS.md` → `### Frontend development` | DELETE (prose), keep bare link | — |
| 5 | Vertical-slice file shape (`index.tsx`/`form.ts`/`functions.ts`/`server.ts`/hook) | FE doc → `## Ownership` (the `offerings/` tree) | STAY+LINK | FE doc `## Ownership` |
| 6 | Same shape, restated | instructions → bullets 2–3 | DELETE | — |
| 7 | Where reusable code goes (`components/ui`, `components/form`, `features/`) | FE doc → `## Reuse` (the three bullets) | STAY+LINK | FE doc `## Reuse` |
| 8 | Same split, restated | instructions → bullet 4 | DELETE | — |
| 9 | "Reuse is earned by multiple real callers; one caller does not justify a generic seam" | FE doc → `## Reuse`, final paragraph | MOVE | Styleguide `### The inclusion test` (ticket 06's two-callers-in-two-slices test). FE doc keeps one sentence of the *principle* plus a link; the measurable test exists only in the styleguide. |
| 10 | Which presentation for which editing use case (overlay vs full page vs AlertDialog vs local-only) | FE doc → `## Form Use Cases` and its four subsections `### Focused Create Or Edit`, `### Page-Defining Form`, `### Destructive Action`, `### Local-Only Settings` | MOVE | Styleguide `ResponsiveFormOverlay` entry, split across `When to use` / `When NOT to use`. `## Form Use Cases` collapses to a one-line pointer. |
| 11 | Same choice rules, restated | `PATTERN.md` → `## Presentation` | DELETE | — |
| 12 | Same choice rules, restated | instructions → bullets 6–7 | DELETE | — |
| 13 | Standard `useFormServerMutation` + `Form` wiring snippet | `PATTERN.md` → `## Standard Wiring` | MOVE | Styleguide `Form` and `useFormServerMutation` entries, `Minimal example` |
| 14 | `defineForm` in a feature-owned `form.ts`; `createServerFn` in `functions.ts`; hook choice; global submit errors; field-level validation in the schema | `PATTERN.md` → `## Default Pattern` steps 1–5 | MOVE | Styleguide `### One workflow end to end: creating a client` (ticket 07 §2), plus the `Form schema authoring` entry for `defineForm` |
| 15 | `mapErrorToFormErrors` / server-error-to-field-error mapping | `PATTERN.md` → `## Edge Cases` | MOVE | Styleguide `useFormServerMutation` entry `Contract` — the single home fixed by ticket 07 §3 |
| 16 | "Do not hand-roll field state and validation" | instructions → bullet 5 | MOVE | Styleguide `Form` entry `When NOT to use` |
| 17 | Form definitions stay feature-owned; routes and generic modules define no business fields | instructions → bullet 8 | DELETE (duplicate of FE doc `## Ownership` + `## Reuse`) | FE doc |
| 18 | Server functions are transport adapters; auth/ownership/normalization/persistence sit behind the feature interface | instructions → bullet 9; FE doc → `## Checklist` line 6 | MOVE | Styleguide `createServerFn transport seam` entry (`Contract`, `When NOT to use`) per ticket 07 §1 |
| 19 | Provider-scoped authentication and ownership | FE doc → `## Data Flow`, the paragraph naming "authentication, provider ownership, normalization, and database writes" | MOVE (the operational contract) | Styleguide `requireOsteopathyProvider` entry `Contract`. FE doc keeps only the layer-ownership sentence, no API detail. |
| 20 | Layer arrow chain (route → presentation → Form + hook → adapter → implementation → persistence) | FE doc → `## Data Flow` code block | STAY+LINK | FE doc `## Data Flow`. The styleguide walkthrough links to it and does not redraw it; the walkthrough names real files, the diagram names layers. |
| 21 | Who owns which state (React Query vs presentation vs server) | FE doc → `## Data Flow`, second paragraph | STAY | FE doc |
| 22 | Mobile ergonomics: 44px targets, scrollable Drawer content, safe-area padding | instructions → bullet 10; FE doc → `## Checklist` last line | MOVE (the numbers) | FE doc, folded into `## Checklist` as one line carrying the 44px and safe-area detail. Not styleguide material: it is a review rule, not a piece with callers. |
| 23 | Review checklist as a whole | FE doc → `## Checklist` | STAY+LINK, rewritten | FE doc. It is an index, not a rule source: lines whose home moved (overlay choice, transport adapter) become pointers to `docs/styleguide.md` instead of restatements. |
| 24 | Domain vocabulary — Service provider, Client, Appointment, Booking request, Public profile, Social link | `CONTEXT.md` → `## People and Records`, `## Public presence` | STAY | `CONTEXT.md`. The styleguide *uses* these terms (the `clients` slice, `requireOsteopathyProvider`) and never redefines them; no glossary entries in `docs/styleguide.md`. |
| 25 | Doc discovery/registration | `AGENTS.md` → `### Frontend development`; `README.md` | STAY+LINK | `AGENTS.md` gains `### Codebase styleguide` pointing at `docs/styleguide.md` (ticket 03); every AGENTS entry is one line and a path, zero rules. |
| 26 | Generic `createServerFn` example | `README.md` → `## Server Functions` | DELETE | Upstream TanStack docs. Same logic ticket 06 applied to vendored `components/ui`: a local copy of upstream material becomes a second source of truth that contradicts the repo's `functions.ts`/`server.ts` split. |
| 27 | Setup, run, build, test, DB, auth, Shadcn install | `README.md` → `# Getting Started`, `## Testing`, `## Styling`, `## Shadcn`, `## Database Setup`, `## Setting up Better Auth` | STAY | `README.md` |
| 28 | Boilerplate routing/loader/API-route tutorials | `README.md` → `## Routing`, `## API Routes`, `## Data Fetching` | DELETE | Upstream TanStack docs; same reason as row 26 |
| 29 | Where issues live | `docs/agents/issue-tracker.md` | STAY | No overlap with the styleguide |
| 30 | How to consume domain docs | `docs/agents/domain.md` → `## Before exploring, read these` | STAY | No overlap. Note: it references `docs/adr/`, which does not exist in this repo yet; that is expected ("proceed silently") and is not a styleguide concern. |

### Correction to tickets 03 and 06: `PATTERN.md` is deleted, not retained

Tickets 03 and 06 both assumed `src/components/form/PATTERN.md` survives as "the deep reference" the styleguide links to. Reading it in full shows that assumption is wrong. All four of its sections — `## Default Pattern`, `## Standard Wiring`, `## Edge Cases`, `## Presentation` — are quick-start material, exactly the register ticket 04 assigned to a styleguide entry. Rows 2, 11, 13, 14 and 15 move all of it. Nothing remains, and its closing line already forwards to `docs/agents/frontend-development.md`.

So: **`src/components/form/PATTERN.md` is deleted.** Where an entry needs depth beyond its own sections, it links to source — `src/components/form/schema.ts` for field records, `validator.ts` for `FormErrors`, `field.tsx` and `conditions.ts` for conditional rendering — which cannot drift from the code the way a hand-written companion doc does. Every "links to PATTERN.md rather than duplicating it" clause in tickets 03 and 06 reads "links to source" instead. No other decision in those tickets changes.

### Correction to ticket 04: the instructions file is emptied, not maintained

`.github/instructions/frontend-development.instructions.md` contains ten bullets and not one original rule; each is a compressed copy of the FE doc or `PATTERN.md`. Its value is the frontmatter — `applyTo: "src/**/*.tsx,src/**/*.form.ts,src/features/**/*.ts"` — which makes a doc auto-attach in Copilot-style editors. Keep the file, keep the frontmatter, delete all ten bullets, and leave only its existing closing line rewritten to point at `docs/agents/frontend-development.md` and `docs/styleguide.md`. Auto-attachment survives; the duplicate rulebook does not.

### The one-line job of each doc afterwards

| Doc | Job |
|---|---|
| `docs/agents/frontend-development.md` | Where code goes and who owns each layer. |
| `docs/styleguide.md` | How to use the eight pieces that already exist, and one end-to-end trace. |
| `CONTEXT.md` | What the domain words mean. |
| `AGENTS.md` | One line per doc saying which one to open. |
| `README.md` | How to install, run, build, and test the app. |
| `.github/instructions/frontend-development.instructions.md` | An `applyTo` glob that auto-attaches the two docs above when editing frontend files. |
| `docs/agents/issue-tracker.md` | Where issues and maps live. |
| `docs/agents/domain.md` | How agents consume the domain docs. |
| `src/components/form/PATTERN.md` | *(deleted)* |

### Confirmation: no rule stated twice

Checked pairwise across all 30 rows. Each topic resolves to exactly one home. The three surviving near-misses, and why each is a pointer rather than a duplicate:

1. **FE doc `## Reuse` vs styleguide `### The inclusion test`** — FE doc states the *principle* ("reuse is earned by multiple real callers") because it governs where code goes; the styleguide owns the *countable test* (two callers, two distinct slices) because it governs what gets an entry. The FE sentence links forward and states no threshold.
2. **FE doc `## Data Flow` vs styleguide `### One workflow end to end: creating a client`** — the diagram names six abstract layers; the walkthrough names five concrete files in `provider-app/clients/`. The walkthrough links to the diagram and never redraws it.
3. **FE doc `## Checklist` vs the entries** — the checklist is a derived review index. Any line whose rule now lives in the styleguide is rewritten as a pointer, so a rule change is a one-file edit.

A rule change should require editing exactly one file. After this reshuffle it does.
