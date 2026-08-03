---
type: grilling
blocked_by: [02, 04]
---
# Set the Inclusion Bar and the Covered Set

## Question

Which pieces earn an entry, and what bar must a piece clear to be added later — given the existing rule that reuse is earned by multiple real callers?

## Done when

The specification states the inclusion test, names the pieces covered in the first version against the inventory, names what is excluded and why (for example vendored `components/ui` primitives documented upstream), and states who decides for a borderline case.

## Answer

### The inclusion test

A piece earns a `docs/styleguide.md` entry when it has **two or more real callers in two or more distinct feature slices or route modules**.

A caller counts when all of these hold:

- It is a non-test, non-doc module under `src/features/**` or `src/routes/**`.
- It imports the piece from outside the piece's own directory. Files inside `src/components/form/**` importing each other are internal wiring, not callers.
- Two files in the same feature slice count as **one** caller. The bar is two independent features, not two imports.

Below the bar, code stays where it lives and is documented by its own source. The bar is a floor for entry, not a promotion trigger: crossing it makes a piece eligible, and it is added when the next contributor touching it writes the entry.

### Covered in v1 of `docs/styleguide.md`

Caller counts verified by import grep on 2026-08-03, counting distinct feature/route modules only.

| Entry | Location | Callers | Evidence |
|---|---|---|---|
| Form | `src/components/form/index.tsx` | **13** | osteopathy public-booking-dialog; provider-app offerings, clients/editor, appointments/editor, articles, events; profile-settings credentials/public-details/availability/location/appointment-booking; routes `osteopathy/onboarding`, `sign-in` |
| ResponsiveFormOverlay | `src/components/form/responsive-form-overlay.tsx` | **7** | public-booking-dialog; offerings, clients, appointments, articles, events; profile-settings credentials |
| useFormServerMutation | `src/components/form/use-form-server-mutation.ts` | **12** | public-booking-dialog; appointments (editor + use-appointments), articles, clients/editor, events; all five profile-settings pages; routes `osteopathy/onboarding` |
| Form schema authoring (`defineForm`, `FieldRecord`, `InferFormShape`) | `src/components/form/schema.ts`, `config.ts` | **8** | appointments, articles, clients, events, offerings, profile-settings `form.ts`; osteopathy `onboarding.form.ts`, `public-booking.form.ts` |
| Structured field types (`fieldset`, `fieldlist`) | `src/components/form/fieldset.tsx`, `fieldlist.tsx` | **3** | osteopathy `onboarding.form.ts`; appointments `form.ts`; profile-settings `form.ts` |
| `createServerFn` transport seam | `*.functions.ts` convention | **9** | osteopathy onboarding/public-booking/directory/provider-profile; provider-app offerings, clients, appointments, articles, events |
| requireOsteopathyProvider | `src/features/provider-app/provider-access.server.ts` | **6** | osteopathy `provider-profile.server.ts`; provider-app offerings, clients, appointments, articles, events `server.ts` |
| ModuleEmptyState | `src/components/provider-app/module-empty-state.tsx` | **3** | routes `osteopathy/inbox`, `osteopathy/notifications`, `osteopathy/testimonials` |

Eight entries. Nothing else ships in v1.

### Excluded, and why

**Vendored `components/ui` primitives (57 files).** shadcn/ui is documented upstream. They appear inside entries as dependencies (Dialog and Drawer under ResponsiveFormOverlay, Input and Label under Form fields), never as entries of their own. Restating upstream docs creates a second source of truth that rots.

**Feature-owned logic** — `server.ts` normalization, validation, and persistence in each slice. These have exactly one owner by design. The vertical-slice rule in `docs/agents/frontend-development.md` says they must not be reused, so documenting them as reusable contradicts the architecture.

**Single-caller and internal-only pieces**, corrected against the inventory, which overstated several:

- **DataTable** (`src/components/data-table/**`) — **0** callers outside its own directory. The inventory's "2-3, borderline" is wrong; nothing in `src/features` or `src/routes` imports it. Not a shared pattern yet, it is unproven infrastructure.
- **`form/conditions.ts`** — **1** caller, `form/field.tsx`. Internal Form wiring, no feature calls it. The inventory's "3-4" is wrong.
- **FileUpload** — `ui/file-upload.tsx` has **1** caller (`form/type.tsx`); `hooks/use-file-upload.ts` has **1** caller (`ui/file-upload.tsx`). The inventory's "3-4" is wrong. Covered as a Form field type inside the Form entry, not as a standalone entry.
- **`use-mobile`** — **2** callers, both infrastructure (`responsive-form-overlay.tsx`, `ui/sidebar.tsx`), zero feature callers. Fails the "distinct feature slices" clause. It is an implementation detail of ResponsiveFormOverlay and is mentioned there.
- **`use-debounced-callback`** (1 caller: `data-table/hook.ts`), **`use-callback-ref`** (1 caller: `use-debounced-callback.ts`) — single internal callers.
- **Stepper** — **1** caller, `routes/osteopathy/onboarding.tsx`. One onboarding flow is not a pattern.
- **`lib/geo.ts`** — 2 files, but both in the osteopathy slice (`onboarding.form.ts`, `landing-page.tsx`). One feature, so it fails the distinct-feature clause.
- **ProviderAppShell** — **1** caller, `routes/osteopathy.tsx`. A root layout mounted once. Route structure, not a reusable piece.
- **`lib/auth.ts`, `lib/utils.ts`** — foundational and universal. Every file uses `cn()`; an entry for it teaches nobody anything. The styleguide documents choices, not ambient utilities.

`src/components/form/PATTERN.md` stays the deep reference for the Form system. The styleguide entry links to it rather than duplicating it.

### Who decides a borderline case

The reviewer of the pull request that proposes the entry. Default is **exclude**: if the reviewer is not convinced the bar is met, the piece does not get an entry, and the contributor may re-propose once a third caller lands. No committee, no separate approval step.

A contributor who believes an excluded piece has crossed the bar states the caller count with file paths in the PR description. Claims without paths get rejected — the counts above were measured, and the inventory's estimates were wrong for DataTable, conditions, FileUpload, and use-mobile.
