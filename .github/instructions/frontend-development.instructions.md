---
description: "Use when implementing or refactoring frontend routes, forms, CRUD workflows, dialogs, drawers, or feature presentation in this repository."
applyTo: "src/**/*.tsx,src/**/*.form.ts,src/features/**/*.ts"
---

# Frontend Development

- Keep files under `src/routes/` limited to TanStack route registration, route loaders, route validation, and router-specific wiring.
- Put business use cases, feature presentation, Form definitions, query/mutation orchestration, server-function adapters, and persistence implementation in a feature-owned folder under `src/features/`.
- Colocate a complete workflow as a vertical slice. Follow the shape used by `src/features/provider-app/offerings/`: `index.tsx`, `form.ts`, `functions.ts`, `server.ts`, and a workflow hook when client orchestration is substantial.
- Keep generic reusable presentation outside feature folders. Shared Form infrastructure belongs in `src/components/form/`; generic UI primitives belong in `src/components/ui/`.
- Use the repository `Form` abstraction for structured editing. Do not hand-roll field state and validation when the field configuration can express the workflow.
- Use `ResponsiveFormOverlay` for focused create/edit workflows: Dialog on larger screens and Drawer on small screens. Keep long, page-defining forms full-page.
- Use `AlertDialog` for destructive confirmation. Do not combine destructive confirmation with the create/edit overlay.
- Keep Form definitions feature-owned. Routes and generic presentation modules must not define business fields or normalization rules.
- Keep server functions as transport adapters. Authentication, ownership, normalization, and persistence belong behind the feature interface.
- Preserve mobile ergonomics: at least 44px targets, scrollable Drawer content, safe-area padding, and actions reachable without content overlap.

See `docs/agents/frontend-development.md` and `src/components/form/PATTERN.md` before implementing a new editing workflow.
