---
type: research
blocked_by: []
---
# Inventory the Reusable Pieces That Exist Today

## Question

What reusable client-side and server-side pieces does this codebase actually have, and how many real callers does each have?

## Done when

A cited inventory asset is saved under this map's `assets/` listing each candidate — `src/components/form/*` (including `ResponsiveFormOverlay`, `schema.ts`, `validator.ts`, `use-form-server-mutation.ts`, `fieldlist`, `fieldset`, `stepper`, `conditions`), `src/components/data-table/*`, `src/components/ui`, `src/components/file`, `src/components/reui`, `src/components/provider-app`, `src/hooks`, `src/lib`, and the server-side seams (`createServerFn` adapters, `provider-access.server.ts`, `src/db/utils.ts`) — with its location, current caller count, and whether it is generic or feature-owned.

## Answer
