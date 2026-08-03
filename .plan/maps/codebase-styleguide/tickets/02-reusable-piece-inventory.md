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

Inventory completed and saved to `.plan/maps/codebase-styleguide/assets/reusable-pieces-inventory.md`. 

**Key findings:**
- **Form System** (10+ callers): Core, ResponsiveFormOverlay, schema/validation, useFormServerMutation, field types, conditions — all high-reuse.
- **Server-Side Seams** (all features): createServerFn pattern, requireOsteopathyProvider guard, feature-owned server.ts logic.
- **DataTable** (2-3 callers): Present but minimal usage; borderline inclusion.
- **FileUpload** (3-4 callers): Hook + server adapter + UI component; multi-caller.
- **Shared Hooks** (3-4 each): use-mobile, use-debounced-callback, use-callback-ref; well-established patterns.
- **Provider-App Layout** (all provider routes): Shared Shell, ModuleEmptyState — foundational.
- **UI Primitives** (`src/components/ui/`): shadcn/ui, already documented upstream; reference rather than duplicate.
- **Feature-Owned** (server.ts, business logic): Stays out; not reused across features.
