# Reusable Pieces Inventory

## Form System

### Core
- **Location:** `src/components/form/index.tsx`
- **Callers:** 10+ features (osteopathy onboarding, public booking, clients, offerings, appointments, articles, events, profile settings)
- **Generic:** Yes — reusable across all features
- **Description:** Main Form component with schema-driven field rendering, validation, and error handling. Wraps TanStack Form.

### ResponsiveFormOverlay
- **Location:** `src/components/form/responsive-form-overlay.tsx`
- **Callers:** Multiple features (clients editor, appointments editor, profile settings modules)
- **Generic:** Yes — presentation wrapper for focused create/edit workflows
- **Description:** Dialog on large screens, Drawer on small screens. Keeps Form submission behavior consistent across screen sizes.

### Schema and Validation
- **Location:** `src/components/form/schema.ts`, `src/components/form/validator.ts`, `src/components/form/config.ts`
- **Callers:** All Form users
- **Generic:** Yes — type-safe field definition and runtime validation
- **Description:** `defineForm`, `InferFormShape` for typed schema; validation error parsing and mapping.

### Server Mutation Hook
- **Location:** `src/components/form/use-form-server-mutation.ts`
- **Callers:** 8+ features (clients, offerings, appointments, articles, events, profile settings)
- **Generic:** Yes — handles client/server round-trip, error mapping to form fields
- **Description:** Wraps `createServerFn` mutations, maps backend validation errors back to Form fields, manages pending state.

### Field Types
- **Location:** `src/components/form/field.tsx`, `src/components/form/fields.tsx`, `src/components/form/fieldlist.tsx`, `src/components/form/fieldset.tsx`, `src/components/form/stepper.tsx`
- **Callers:** All features using Form
- **Generic:** Yes — text, select, combobox, checkbox, fieldlist (repeating), fieldset (groups), stepper
- **Description:** Reusable field renderers; fieldlist and fieldset are for structured nested data.

### Conditions
- **Location:** `src/components/form/conditions.ts`
- **Callers:** Features with conditional fields (profile settings, onboarding)
- **Generic:** Yes — show/hide fields based on other field values
- **Description:** Declarative field visibility rules.

### Pattern Documentation
- **Location:** `src/components/form/PATTERN.md`
- **Description:** Ownership, wiring standard, edge cases. Already a canonical reference.

---

## DataTable System

### Core
- **Location:** `src/components/data-table/index.tsx`, `src/components/data-table/hook.ts`
- **Callers:** Minimal usage observed; appointments and profile-settings reference it
- **Generic:** Yes — TanStack Table wrapper with pagination, filtering, column visibility
- **Description:** Reusable table component; feature-owned config, data fetching via React Query.

### Configuration
- **Location:** `src/components/data-table/config.ts`, `src/components/data-table/types.ts`
- **Callers:** Features defining table columns
- **Generic:** Yes — column definitions, sorting, filtering rules
- **Description:** Type-safe table schema.

---

## Server-Side Seams

### createServerFn Transport
- **Callers:** All features (osteopathy, clients, offerings, appointments, articles, events, profile settings)
- **Generic:** Yes — TanStack Start pattern for RPC-style server functions
- **Description:** Used in `*.functions.ts` files; paired with `useFormServerMutation` on the client.

### Authenticated Provider Access
- **Location:** `src/features/provider-app/provider-access.server.ts`
- **Callers:** All provider-app features
- **Generic:** Yes (within provider app) — guard and context for authenticated provider operations
- **Description:** `requireOsteopathyProvider()` ensures auth and provider ownership; returned `{ userId, providerId }` used downstream.

### Server Mutations
- **Location:** Feature-owned `server.ts` files (e.g., `src/features/provider-app/clients/server.ts`)
- **Callers:** Feature-specific server functions
- **Generic:** No — feature-owned business logic and persistence
- **Description:** Normalization, validation, database writes. The feature owns this layer.

---

## UI Primitives

### Form Field UI
- **Location:** `src/components/ui/input.tsx`, `src/components/ui/label.tsx`, `src/components/ui/field.tsx`
- **Callers:** Form, feature-specific forms
- **Generic:** Yes — low-level input and label primitives
- **Description:** Wrapped by Form field renderers; available for direct use in custom layouts.

### Dialogs and Drawers
- **Location:** `src/components/ui/dialog.tsx`, `src/components/ui/drawer.tsx`
- **Callers:** ResponsiveFormOverlay, other modal workflows
- **Generic:** Yes — shadcn/ui primitives
- **Description:** Presentation layer for overlays and modals.

### Alert Dialog
- **Location:** `src/components/ui/alert-dialog.tsx`
- **Callers:** Destructive action confirmations
- **Generic:** Yes — separated from Form overlay for delete/archive flows
- **Description:** Used for destructive confirmation, kept separate from create/edit Form.

### Buttons, Cards, Sections
- **Location:** `src/components/ui/` (comprehensive collection of shadcn/ui components)
- **Callers:** All features and layout components
- **Generic:** Yes — vendored upstream, documented in shadcn/ui
- **Description:** Low-level UI building blocks. Already have external documentation.

---

## File Upload

### Hook
- **Location:** `src/hooks/use-file-upload.ts`
- **Callers:** Features requiring file upload (profile settings, possibly articles)
- **Generic:** Partial — wraps uploadthing logic
- **Description:** Local file handling; paired with server-side uploadthing configuration.

### Server Adapter
- **Location:** `src/lib/uploadthing.server.ts`
- **Callers:** Server functions in features doing file upload
- **Generic:** Yes — uploadthing configuration and middleware
- **Description:** Handles file storage and CDN; feature-owned calls to this layer.

### UI Component
- **Location:** `src/components/ui/file-upload.tsx`
- **Callers:** Features with file input
- **Generic:** Yes — reusable file picker UI
- **Description:** Drag-and-drop, file browser, progress feedback.

---

## Shared Hooks

### use-mobile
- **Location:** `src/hooks/use-mobile.ts`
- **Callers:** ResponsiveFormOverlay, responsive layout decisions
- **Generic:** Yes — media query hook for screen size detection
- **Description:** Used to decide Dialog vs Drawer rendering.

### use-debounced-callback
- **Location:** `src/hooks/use-debounced-callback.ts`
- **Callers:** Features with typeahead or search (profile settings, directory search)
- **Generic:** Yes — debounced callback wrapper
- **Description:** Reduces rapid event handling (e.g., autocomplete filtering).

### use-callback-ref
- **Location:** `src/hooks/use-callback-ref.tsx`
- **Callers:** Advanced form field handling
- **Generic:** Yes — callback ref pattern for controlled components
- **Description:** Stabilizes callback identity across renders.

---

## Shared Utilities

### Geolocation
- **Location:** `src/lib/geo.ts`
- **Callers:** Features with location selection (profile settings, osteopathy onboarding)
- **Generic:** Yes — country/state/city fetching
- **Description:** Shared data source for location dropdowns; no persistence logic.

### Auth
- **Location:** `src/lib/auth.ts`, `src/lib/auth-client.ts`
- **Callers:** All authenticated features
- **Generic:** Yes — Better Auth integration
- **Description:** Session management; not specific to styleguide entries, but foundational.

### Utils
- **Location:** `src/lib/utils.ts`
- **Callers:** Everywhere
- **Generic:** Yes — `cn()` for class merging, etc.
- **Description:** Low-level utilities; foundational.

---

## Provider-App Layout

### Shared Shell
- **Location:** `src/components/provider-app/provider-app-shell.tsx`
- **Callers:** All provider-app routes
- **Generic:** Yes (within provider app) — navigation, layout structure
- **Description:** Feature-independent layout wrapper.

### Module Empty State
- **Location:** `src/components/provider-app/module-empty-state.tsx`
- **Callers:** Features with empty states (appointments, articles, clients when no data)
- **Generic:** Yes (within provider app) — standardized empty placeholder
- **Description:** Consistent messaging for empty data states.

---

## Summary of Caller Counts

| Piece | Type | Caller Count | Inclusion Bar |
|-------|------|--------------|---------------|
| Form | Component | 10+ | Yes |
| ResponsiveFormOverlay | Component | 5+ | Yes |
| useFormServerMutation | Hook | 8+ | Yes |
| DataTable | Component | 2-3 | Borderline |
| FileUpload | Component + Hook | 3-4 | Yes |
| Conditions | Utility | 3-4 | Yes |
| Stepper, Fieldset, Fieldlist | Field Components | 4+ | Yes |
| Provider-App Shell | Layout | All provider routes | Yes |
| ModuleEmptyState | Component | 3+ | Yes |
| use-mobile | Hook | 3+ | Yes |
| GeolocationAPI | Utility | 2-3 | Borderline |

**Generic UI Primitives** (`src/components/ui/`) are shadcn/ui—already documented upstream, referenced as dependencies rather than entries.

**Feature-Owned** modules (`server.ts`, business logic) stay out of the styleguide; they are not reused across features.
