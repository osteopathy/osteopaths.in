# Frontend Development

## Ownership

TanStack route files register URLs. A route may own router-specific concerns such as loaders, search validation, and route guards, but it should not contain a feature's Form fields, presentation, query orchestration, server functions, or persistence implementation.

Feature workflows live under `src/features/<area>/<use-case>/` as vertical slices. Use only the files the workflow needs:

```text
src/features/provider-app/offerings/
├── index.tsx                     # Feature presentation
├── form.ts                       # Form fields and defaults
├── functions.ts                  # createServerFn transport adapters
├── server.ts                     # Ownership, normalization, persistence
└── use-offerings-management.ts   # React Query workflow

src/routes/app/offerings.tsx      # Route registration only
```

The route imports the feature page:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { OfferingsPage } from "#/features/provider-app/offerings";

export const Route = createFileRoute("/app/offerings")({
  component: OfferingsPage,
});
```

## Reuse

Put code in `src/components/` only when it is generic presentation with no business vocabulary or business rules.

- `src/components/ui/`: low-level UI primitives.
- `src/components/form/`: generic Form rendering, validation plumbing, and responsive Form presentation.
- `src/features/`: use-case fields, defaults, messages, workflow state, transport adapters, and persistence.

Do not move feature presentation into `components/` merely because it renders JSX. Reuse is earned by multiple real callers; the test for whether a piece is reusable enough to document lives in [`docs/styleguide.md`](../styleguide.md).

## Form Use Cases

See the `ResponsiveFormOverlay` entry in [`docs/styleguide.md`](../styleguide.md) for which presentation to use for which editing use case.

## Data Flow

```text
Route registration
  → feature presentation
  → Form + workflow hook
  → createServerFn adapter
  → authenticated feature implementation
  → persistence
```

React Query owns remote loading, mutation state, and invalidation. The feature presentation owns visual state such as which record is being edited and whether the overlay is open. The server implementation owns authentication, provider ownership, normalization, and database writes.

## Checklist

This checklist is an index. Where a line points elsewhere, that other place is the only source of the rule.

- Route file is registration-only unless router behavior is required (see `## Ownership`).
- Business fields live in the feature Form module (see `## Ownership` and `## Reuse`).
- Generic modules contain no feature-specific vocabulary (see `## Reuse`).
- Presentation choice for the editing workflow matches the `ResponsiveFormOverlay` entry in [`docs/styleguide.md`](../styleguide.md).
- The server function stays a transport adapter, per the `createServerFn` transport seam entry in [`docs/styleguide.md`](../styleguide.md).
- Mobile content keeps at least 44px targets, scrollable Drawer content, safe-area padding, and actions reachable without content overlap.
- If this change alters a shared piece's public contract, its `docs/styleguide.md` entry is updated in this change. Run `npm test`.
