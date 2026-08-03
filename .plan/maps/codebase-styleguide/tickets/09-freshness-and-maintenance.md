---
type: grilling
blocked_by: [08]
---
# Decide How the Styleguide Stays True

## Question

What keeps the styleguide from drifting as the shared pieces change, and how is drift detected?

## Done when

The specification states the update trigger (for example, changing a shared module's public contract updates its entry in the same change), who or what enforces it, whether any check is automated, and what an entry may not contain because it would go stale.

## Answer

### 1. The update trigger

**Changing a shared module's public contract updates its entry in the same change.** Not a follow-up commit, not a doc ticket — the same pull request.

"Shared module" means one of the eight pieces holding an entry per ticket 06. "Public contract" is exactly the material an entry carries per ticket 04, so the trigger is mechanical: if the change edits a fact printed in `docs/styleguide.md`, the entry moves with it. Concretely, a PR must touch `docs/styleguide.md` when it:

- renames or moves an entry's file, or changes what it exports (`src/components/form/index.tsx`, `responsive-form-overlay.tsx`, `use-form-server-mutation.ts`, `schema.ts`, `config.ts`, `fieldset.tsx`, `fieldlist.tsx`, `provider-access.server.ts`, `module-empty-state.tsx`);
- adds, removes, or renames a prop or option named in a `Key props/contract` section;
- changes a contract rule stated in an entry — the `functions.ts`/`server.ts` split, `server.ts` taking `headers: Headers` first, `requireOsteopathyProvider` returning `{ userId, providerId }`, the dotted-path `formErrors` mapping, or the guard's user-facing error copy;
- deletes or renames the caller a `Real caller link` points at;
- changes the five files in the `creating a client` walkthrough (ticket 07 §2) such that the trace no longer describes them.

The inverse is equally binding: **internal refactors that leave the contract intact do not touch the styleguide.** Rewriting `conditions.ts` internals, changing how `field.tsx` renders, or reordering `server.ts` helpers is not a doc event. An entry that changes on every refactor is an entry documenting the wrong things.

Crossing the inclusion bar is *not* a trigger. Ticket 06 already settled that: the bar makes a piece eligible, and the entry is written by the next contributor who touches it.

### 2. Who enforces it

**The pull request reviewer**, using the existing `## Checklist` in `docs/agents/frontend-development.md`.

There is no CI to delegate to. The repo has **no `.github/workflows/` directory** — no GitHub Actions, no build/test job, nothing that runs on push or PR. Naming a CI job here would invent one. `.github/` contains only `instructions/frontend-development.instructions.md`, which is editor auto-attach material and enforces nothing.

So ticket 08's row 23 rewrite of `## Checklist` gains one line, and it is the whole enforcement mechanism:

> - If this change alters a shared piece's public contract, its `docs/styleguide.md` entry is updated in this change. Run `npm test`.

Same reviewer as ticket 06's borderline calls. No doc owner, no rotation, no separate review step — a second process nobody runs is worse than one line on a checklist that is already read.

### 3. What is automated

**Yes, one check: a link-and-export resolver test.** It is worth automating precisely because it catches the drift a reviewer misses — a file renamed in a PR that never opens `docs/styleguide.md`.

- **Where it lives:** `src/components/form/styleguide-links.test.ts`. It must sit under `src/` and end in `.test.ts` because `vitest.config.ts` sets `include: ["src/**/*.test.ts", "src/**/*.test.tsx"]`; a test at the repo root would silently never run. It reads `docs/styleguide.md` from disk via `node:fs` relative to `import.meta.url`.
- **What it checks**, and nothing more:
  1. Every path in an `Import path` / `Where it lives` section resolves to an existing file (after `#/` → `src/` mapping from the `imports` field in `package.json`).
  2. Every named symbol claimed at that path is actually exported from it — `Form`, `ResponsiveFormOverlay`, `useFormServerMutation`, `defineForm`, `FieldRecord`, `InferFormShape`, `fieldset`, `fieldlist`, `requireOsteopathyProvider`, `ModuleEmptyState`, `mapErrorToFormErrors`, `getErrorMessage` — asserted by importing the module and reading its keys, plus a source read for type-only exports.
  3. Every repo-relative path in a `Real caller link` and in the five walkthrough steps resolves to an existing file.
  4. Every relative markdown link in `docs/styleguide.md` resolves — this is what catches the `PATTERN.md` deletion (ticket 08) leaving a dead link behind.
  5. `src/components/form/PATTERN.md` does **not** exist, and no doc links to it.
- **How it runs:** `npm test` (`vitest run`), locally and in review. When a CI workflow is eventually added, it runs `npm test` and this check comes along free — no styleguide-specific job is ever needed.
- **Explicitly not checked:** prose accuracy, prop lists, whether an example still compiles, whether caller counts still meet the bar. Those need a human or a parser that would itself rot. The check answers one question cheaply — *does everything this doc points at still exist?* — and a green run is not a claim the doc is correct.

### 4. What an entry may NOT contain

Content that goes stale faster than anyone will update it. Banned outright:

- **Caller counts and lists of every caller.** The counts in ticket 06 are inclusion evidence dated 2026-08-03 and stay in the ticket. An entry links to **one** representative slice.
- **Full prop tables or exhaustive option lists.** Only the handful of props a reader needs to use the piece. `src/components/form/schema.ts` and `config.ts` are the complete list, and they cannot drift from themselves.
- **Copied type definitions or interface bodies.** Name the type and link to source; never paste `FormErrors`, `FieldRecord`, or `InferFormShape`.
- **Internal implementation detail** — how `conditions.ts` evaluates, how `use-mobile` picks its breakpoint, how `field.tsx` dispatches on field type. Refactors change these weekly and must not be doc events (§1).
- **Line numbers, or links pinned to a line or a commit SHA.** File paths only.
- **Dates, version numbers, "recently added", "new", "as of", "currently", "we are migrating to".** Any sentence true only at the moment of writing.
- **Testing patterns, advanced edge cases, and deep implementation** — already excluded by ticket 04.
- **Restatements of a rule whose home is another doc** (ticket 08). No ownership rules, no vertical-slice rules, no domain definitions. Link instead.
- **Copies of upstream shadcn/ui or TanStack documentation** — same reasoning ticket 08 used to delete README rows 26 and 28.
- **TODOs, open questions, or "not yet implemented" notes.** Those belong in `.plan/`, and a stale TODO in a styleguide reads as a live instruction.

The test in §3 enforces only that paths resolve. This list is a review rule, and a reviewer rejecting a PR on it needs to point at exactly one bullet above.
