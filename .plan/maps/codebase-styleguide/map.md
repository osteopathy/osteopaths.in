# Codebase Styleguide

## Destination

A handoff-ready specification for a codebase styleguide that catalogues this repo's reusable client-side and server-side building blocks (Form and its `ResponsiveFormOverlay`/schema-validation plumbing, DataTable, upload and server-function seams) — naming where it lives, what one entry contains, which pieces it covers, how it relates to the existing docs, and how it is kept current.

## Notes

- Domain: shared frontend and server infrastructure for the provider app.
- Consult `CONTEXT.md`, `docs/agents/frontend-development.md`, `src/components/form/PATTERN.md`, and `.github/instructions/frontend-development.instructions.md`.
- Reuse vocabulary already fixed by the frontend-development doc: `components/ui`, `components/form`, feature vertical slices. The styleguide documents that reality, it does not redraw it.
- This map records decisions only. Writing the full styleguide content is downstream; the exemplar entry produced while charting is a prototype to react to, not the deliverable.

## Decisions so far

- [Name the Styleguide's Audience and Job](tickets/01-audience-and-purpose.md) — Agent sessions and contributors; prevents duplicate coding patterns by canonicalizing Form, DataTable, server-function seams, and uploads.
- [Inventory the Reusable Pieces That Exist Today](tickets/02-reusable-piece-inventory.md) — Inventory completed: Form System (10+), Server Seams (all features), FileUpload (3-4), Shared Hooks (3-4 each), Provider-App Layout (all routes). UI Primitives and feature-owned logic are excluded.
- [Decide Where the Styleguide Lives and What Form It Takes](tickets/03-artifact-location-and-format.md) — Single markdown file at `docs/styleguide.md` with clean, concise entries; discovered via README and AGENTS; PATTERN.md remains the deep reference.
- [Define the Anatomy of One Styleguide Entry](tickets/04-entry-anatomy.md) — What | When to use | Import path | Minimal example | Key props | Real caller link. Excluded: deep implementation, testing, advanced edge cases.

## Not yet specified

- Whether styleguide entries carry live/rendered examples (a component gallery route) rather than prose plus code blocks — depends on the artifact format decision.
- How design tokens, theming, and Tailwind conventions are covered, if at all.
- Coverage of non-UI shared utilities (`src/lib`, `src/hooks`) beyond whatever the inventory shows is genuinely reused.
- Whether the styleguide gets an automated freshness check in CI.

## Out of scope

<!-- Work ruled beyond the destination; closed, never graduates. -->
