# Exemplar Entry (prototype for `docs/styleguide.md`)

Prototype of the entry anatomy decided in ticket 04, applied to the hardest case: `Form` plus `ResponsiveFormOverlay`. Code below is copied from `src/features/provider-app/clients/`.

---

## Form

**What** — Schema-driven form renderer built on TanStack Form: you pass a field record, it renders the fields, validates them, and hands you typed values on submit.

**When to use** — Any structured create/edit workflow. If a screen collects more than one field and writes to the server, use `Form` rather than hand-wiring inputs.

**When NOT to use** — Single-control interactions (a search box, a status `Select` filter, an inline toggle): use the `components/ui` primitive directly. Destructive confirmation goes through `AlertDialog`, not a Form.

**Import path**

```ts
import Form from "#/components/form";                       // default export
import { defineForm } from "#/components/form/schema";
import type { InferFormShape } from "#/components/form/schema";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
```

**Minimal example** — `src/features/provider-app/clients/form.ts` + `editor.tsx`, trimmed:

```tsx
// form.ts — feature-owned field record
export const clientFields = {
  name: { type: "text" as const, label: "Client name", required: true, minLength: 2 },
  email: {
    type: "text" as const,
    label: "Email",
    validator: (value: unknown) =>
      !value || /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.",
  },
  status: {
    type: "select" as const,
    label: "Status",
    defaultValue: "active",
    items: [{ label: "Active", value: "active" }, { label: "Blocked", value: "blocked" }],
  },
};
export const clientSchema = defineForm(clientFields);
export type ClientFormValues = InferFormShape<typeof clientFields>;

// editor.tsx — presentation
const mutation = useFormServerMutation(createClientFn, {
  onSuccess: async () => {
    await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
    await onSaved();
  },
});

<Form
  fields={clientFields}
  errors={mutation.formErrors || undefined}
  onSubmit={(data) => mutation.onSubmit(data as ClientFormValues)}
  className="space-y-4"
>
  {(Render) => (
    <>
      <Render className="grid gap-3 sm:grid-cols-2" />
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving..." : "Save client"}
      </Button>
    </>
  )}
</Form>
```

**Key props/contract**

- `fields: T extends FieldRecord` — required. The field record itself, not the `defineForm` result. (`defineForm(fields)` returns `{ fields, '~standard' }`; pass `schema.fields` if you hold the schema.)
- `onSubmit(data, setErrors)` — required. `data` is typed as `InferFormShape<T>`. The second argument lets you push field errors back imperatively.
- `errors?: FormErrors` — `Record<string, string | string[]>` keyed by dotted field path. Controlled: pass `mutation.formErrors || undefined`.
- `defaultValues?: Record<string, unknown>` — merged over each field's own `defaultValue`.
- `onValuesChange?`, `onSubmitInvalid?` — change listener and invalid-submit hook.
- `children` — either plain nodes (rendered after all fields, replacing the default Submit button) or a **render prop** `(Render) => ...`. `Render` accepts `{ path?, className? }`; omit `path` for all fields, pass a key for one field or one group.
- Remaining props spread onto the native `<form>` element.
- Field-level rules (`required`, `minLength`, `validator`, `placeholder`, `items`) live in the field record, not on `Form`.

**Real caller** — `src/features/provider-app/clients/editor.tsx` (field record in `form.ts`, server functions in `functions.ts`).

---

## ResponsiveFormOverlay

**What** — Presentation wrapper that renders its children in a `Dialog` on desktop and a `Drawer` on mobile, decided by `useIsMobile()`.

**When to use** — Focused create/edit workflows launched from a list or detail page, where the same Form should work on both screen sizes.

**When NOT to use** — Long, page-defining workflows (onboarding, multi-step): keep those full-page. Destructive confirmation: use `AlertDialog`. It is not a generic modal — it always renders a titled header intended for a form.

**Import path**

```ts
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
```

**Minimal example** — `src/features/provider-app/clients/index.tsx`, trimmed:

```tsx
const [editorOpen, setEditorOpen] = useState(false);
const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);

<ResponsiveFormOverlay
  open={editorOpen}
  onOpenChange={(open) => { if (!open) closeEditor(); }}
  title={editingClient ? "Edit client" : "Add client"}
  description={editingClient ? "Update this client record." : "Add a client to your directory."}
>
  <ClientEditor
    key={editingClient?.id ?? "new"}
    mode={editingClient ? "edit" : "create"}
    initialValues={editingClient ?? undefined}
    onSaved={closeEditor}
  />
</ResponsiveFormOverlay>
```

**Key props/contract**

- `open: boolean`, `onOpenChange: (open: boolean) => void` — fully controlled; there is no trigger slot, you render your own button.
- `title: string`, `description: string` — both **required** strings, rendered into the Dialog/Drawer header.
- `children: ReactNode` — the Form (usually a feature-owned editor component).
- No `className`/size escape hatch: widths and scroll behaviour are fixed (`sm:max-w-xl` dialog, scrollable drawer body).
- Mount the editor with a `key` so switching records resets Form state; the overlay does not remount children for you.

**Real caller** — `src/features/provider-app/clients/index.tsx` (also offerings, appointments, articles, events, profile-settings credentials).
