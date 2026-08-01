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

Do not move feature presentation into `components/` merely because it renders JSX. Reuse is earned by multiple real callers; one caller does not justify a generic seam.

## Form Use Cases

Use the shared `Form` abstraction for structured editing.

### Focused Create Or Edit

Use `ResponsiveFormOverlay`. It renders a Dialog on larger screens and a Drawer on small screens. The feature owns the Form and passes it as the overlay content.

Good fits include an Offering, Client, testimonial, availability exception, or another bounded record editor.

### Page-Defining Form

Keep long workflows such as Public Details full-page. A long Form inside a Drawer makes review and navigation harder and weakens the route's purpose.

### Destructive Action

Use `AlertDialog` for archive or delete confirmation. Keep destructive confirmation separate from the create/edit Form overlay.

### Local-Only Settings

Form may still be used when persistence is local, such as provider navigation preferences. Keep browser storage in the feature module and do not introduce a server seam when no server adapter exists.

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

- Route file is registration-only unless router behavior is required.
- Business fields live in the feature Form module.
- Focused editor uses Dialog on large screens and Drawer on small screens.
- Long editor remains full-page.
- Destructive action uses AlertDialog.
- Server function is a transport adapter, not the business implementation.
- Generic modules contain no feature-specific vocabulary.
- Mobile content scrolls and clears safe areas.
