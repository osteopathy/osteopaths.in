# Codebase Styleguide

The reusable building blocks of this app: what each one is, when to reach for it, and what
using it commits you to. Ownership rules and the layer diagram live in
[`docs/agents/frontend-development.md`](agents/frontend-development.md); this file documents
the pieces themselves.

Each entry follows the same shape: What, When to use, When NOT to use, Import path,
Minimal example, Key props/contract, Real caller link.

## Form

**What** — Schema-driven form renderer built on TanStack Form: you pass a field record, it
renders the controls, validates them, and hands you typed values on submit.

**When to use** — Any structured create/edit workflow. If a screen collects more than one
field and writes to the server, use `Form` rather than hand-wiring inputs.

**When NOT to use** — Single-control interactions (a search `Input`, a status `Select`
filter, an inline toggle): use the `components/ui` primitive directly. Destructive
confirmation goes through `AlertDialog`, not a Form.

**Import path**

```ts
import Form from "#/components/form";
import type { FieldRecord } from "#/components/form/config";
import type { InferFormShape } from "#/components/form/schema";
```

**Minimal example** — trimmed from `src/features/provider-app/clients/editor.tsx`:

```tsx
const fields = useMemo(() => ({
  ...clientFields,
  name: { ...clientFields.name, defaultValue: initialValues?.name ?? "" },
} satisfies FieldRecord), [initialValues]);

const mutation = useFormServerMutation(createClientFn, { onSuccess: onSaved });

<Form fields={fields} errors={mutation.formErrors || undefined} onSubmit={handleSubmit} className="space-y-4">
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

The submit payload is inferred from the `fields` prop:

```tsx
<Form
  fields={fields}
  onSubmit={(data) => {
    data.name; // typed from fields
    data.status; // typed from fields
  }}
/>
```

**Key props/contract**

- `fields: T extends FieldRecord` — required. The field record itself, not the `defineForm`
  result. If you hold a schema, pass `schema.fields`.
- `onSubmit(data, setErrors)` — required. `data` is typed as `InferFormShape<T>`; the second
  argument pushes field errors back imperatively.
- Do not annotate the submit payload as `Record<string, unknown>` or duplicate the form
  value type. Preserve the field record's literals with `satisfies FieldRecord` or `as const`
  so `Form` can infer the exact payload from `fields`.
- `errors?: FormErrors` — controlled, keyed by dotted field path. Pass
  `mutation.formErrors || undefined`; see [useFormServerMutation](#useformservermutation)
  for where those keys come from.
- `defaultValues?: Record<string, unknown>` — merged over each field's own `defaultValue`.
- `onValuesChange?`, `onSubmitInvalid?` — change listener and invalid-submit hook.
- `children` — either plain nodes (rendered after all fields, replacing the default submit
  button) or a render prop `(Render) => ...`. `Render` takes `{ path?, className? }`; omit
  `path` for every field, pass a key for one field or one group.
- Remaining props spread onto the native `<form>` element.
- Field-level rules (`required`, `minLength`, `validator`, `placeholder`, `items`) live in
  the field record, never on `Form`. See
  [Form schema authoring](#form-schema-authoring).

**Real caller** — [`src/features/provider-app/clients/editor.tsx`](../src/features/provider-app/clients/editor.tsx)

## ResponsiveFormOverlay

**What** — Presentation wrapper that renders its children in a `Dialog` on desktop and a
`Drawer` on mobile, decided by `useIsMobile()`.

**When to use** — Focused create/edit workflows launched from a list or detail page, where
the same Form should work on both screen sizes.

**When NOT to use** — Long, page-defining workflows such as onboarding or multi-step flows:
keep those full-page. Destructive confirmation uses `AlertDialog`. It is not a generic
modal — it always renders a titled header intended for a form.

**Import path**

```ts
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
```

**Minimal example** — trimmed from `src/features/provider-app/clients/index.tsx`:

```tsx
<ResponsiveFormOverlay
  description={editingClient ? "Update this client record and your private notes." : "Add a client to your private provider directory."}
  onOpenChange={(open) => {
    if (!open) closeEditor();
  }}
  open={editorOpen}
  title={editingClient ? "Edit client" : "Add client"}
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

- `open: boolean`, `onOpenChange: (open: boolean) => void` — fully controlled. There is no
  trigger slot; you render your own button.
- `title: string`, `description: string` — both required, rendered into the Dialog or
  Drawer header.
- `children: ReactNode` — the Form, usually a feature-owned editor component.
- No `className` or size escape hatch: widths and scroll behaviour are fixed by the
  component.
- Mount the child with a `key` so switching records resets Form state; the overlay does not
  remount children for you.

**Real caller** — [`src/features/provider-app/clients/index.tsx`](../src/features/provider-app/clients/index.tsx)

## useFormServerMutation

**What** — Hook that wraps a server function in a React Query mutation and splits its
failures into a page-level `error` string and field-level `formErrors`.

**When to use** — Whenever a `Form` submits to a server function. It is the standard bridge
between the two.

**When NOT to use** — Reads: use `useQuery` with the `GET` server function directly.
Non-form mutations such as archive or restore buttons: call `useMutation` yourself, since
there are no field errors to map.

**Import path**

```ts
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
```

**Minimal example** — trimmed from `src/features/provider-app/clients/editor.tsx`:

```tsx
const mutation = useFormServerMutation(createClientFn, {
  onSuccess: async () => {
    await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
    await onSaved();
  },
});

{mutation.error ? <p className="text-sm text-destructive">{mutation.error}</p> : null}
<Form fields={fields} errors={mutation.formErrors || undefined} onSubmit={handleSubmit}>
```

**Key props/contract**

- Call it as `useFormServerMutation(serverFn, options?)`. It returns `onSubmit`, `error`,
  `formErrors`, `setError`, `setFormErrors`, `isPending`, and the underlying `mutation`.
- `onSubmit(data)` calls the server function with `{ data }`, resolves to the result, and
  returns `null` on failure instead of throwing. Callers do not need a `try`/`catch`.
- **Error mapping, stated here and nowhere else.** A server function's `.validator(schema)`
  rejects with issues carrying a `path` array. The hook joins each `path` with `.` into a
  dotted field key and exposes the result as `formErrors`, which the caller hands to `Form`
  as `errors={mutation.formErrors || undefined}`. Dotted keys are what make nested
  fieldset and fieldlist paths land on the right control.
- A plain `throw new Error("...")` from a slice's `server.ts` carries no path, so it never
  reaches a field. It surfaces only as `error`, a string the caller renders itself. To
  attach a message to a field, fail in the validator schema, not in the implementation.
- `options.onSuccess(result)` runs after a successful call — invalidate queries and close
  the overlay here.
- `options.getErrorMessage(error)` and `options.mapErrorToFormErrors(error)` are the escape
  hatches for error shapes the default mapping does not recognise. Returning `null` from
  `mapErrorToFormErrors` falls back to the default.
- `FormErrors` itself is defined in
  [`src/components/form/validator.ts`](../src/components/form/validator.ts).

**Real caller** — [`src/features/provider-app/clients/editor.tsx`](../src/features/provider-app/clients/editor.tsx)

## Form schema authoring

**What** — `defineForm` turns a field record into a Standard Schema validator usable as a
server function's `.validator()`, and `InferFormShape` derives the submitted value type from
the same record.

**When to use** — Every slice with a form. Declare the fields once in the slice's `form.ts`,
render them with `Form`, and validate them on the server with the same object.

**When NOT to use** — Server-side shapes that are not a form: id lookups and list filters
use a plain `zod` schema in `functions.ts`. Do not build a field record just to validate a
`clientId`.

**Import path**

```ts
import { defineForm } from "#/components/form/schema";
import type { InferFormShape } from "#/components/form/schema";
import type { FieldRecord } from "#/components/form/config";
```

**Minimal example** — trimmed from `src/features/provider-app/clients/form.ts`:

```ts
export const clientFields = {
  name: {
    type: "text" as const,
    label: "Client name",
    required: true,
    minLength: 2,
    placeholder: "e.g. Asha Rao",
  },
  email: {
    type: "text" as const,
    label: "Email",
    placeholder: "you@example.com",
    validator: (value: unknown) => {
      if (!value || String(value).trim() === "") return true;
      return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
    },
  },
  status: {
    type: "native-select" as const,
    label: "Status",
    defaultValue: "active",
    items: [
      { label: "Active", value: "active" },
      { label: "Blocked", value: "blocked" },
    ],
  },
};

export const clientSchema = defineForm(clientFields);
```

**Key props/contract**

- A field record maps a key to a field config carrying at least a `type`. A nested plain
  object with no `type` is a *group*: it lays fields out together but flattens away in the
  submitted value.
- Write field literals with `as const` on `type` (or type the record as `FieldRecord`) so
  `InferFormShape` can resolve the value type instead of widening to `string`.
- `defineForm(fields)` returns `{ fields, "~standard" }`. Pass the whole object to
  `.validator()`; pass `.fields` to `Form`.
- Validation happens in the schema, so it runs identically on the client and on the server.
  `required` and `minLength` are declarative; `validator(value)` returns `true`, `false`, or
  a message string, and may be async.
- Issues carry a path, which is what makes them land on a field. See
  [useFormServerMutation](#useformservermutation).
- A nested field may reference a sibling in `showIf` with a `./` path, such as
  `showIf: ["./disabled", "ne", true]`. The renderer resolves it against the
  field's parent fieldset or fieldlist item.
- `InferFormShape<typeof fields>` is the submit payload type; derive it, do not hand-write
  it alongside the record.
- Use `type: "date-range"` for a range picker. It submits a `{ from?: Date; to?: Date }`
  value; `type: "date"` is reserved for a single date.
- Use `type: "time"` for an `HH:mm` string. It renders a select from `06:00` through
  `23:00` in 30-minute intervals by default; override it with
  `slots: { from: "10:30", to: "22:00", interval: 30 }`, or use `variant: "input"`.
- Use `type: "duration"` for minutes. It renders `0, 15, 30, 45, 60` by default; configure
  `min`, `max`, and `interval`, or use `variant: "numeric-input"`.

**Form-to-persistence flow**

The feature-owned `FieldRecord` is the input contract: it declares the values the user is
allowed to submit. The same record is then used at each boundary:

```text
FieldRecord
  -> Form renders controls and collects values
  -> defineForm(FieldRecord) derives validation and value types
  -> createServerFn(...).validator(schema) validates the request
  -> server implementation applies domain rules and persists to the database
```

- Keep the `FieldRecord` and its `defineForm` schema in the feature's `form.ts`.
- Pass `schema.fields` to `Form` and use the inferred output type for the submit handler.
- Pass the same `schema` to the server function's `.validator()`; do not duplicate the form
  shape in a second request schema.
- Keep transport conversion in `functions.ts`; authentication, ownership checks,
  normalization, domain operations, and database writes belong in the server implementation.

**Real caller** — [`src/features/provider-app/clients/form.ts`](../src/features/provider-app/clients/form.ts)

## Field record composition

**What** — `updateFormFields` creates a cloned field record with one nested field property
updated while preserving the field record's type information. `addDefaultValues` creates a
cloned field record from an edit-value object whose shape is inferred from the fields.

**When to use** — Keep static field configuration, options, and defaults in the feature's
`form.ts`. Use `addDefaultValues` in edit flows when an existing record supplies several
defaults at once. Use `updateFormFields` for individual runtime changes, such as
asynchronously loaded select items.

**When NOT to use** — Do not rebuild or update a field for a static value that can be declared
where the field is defined. Do not use a nested path past a leaf field; paths descend only
through plain groups, `fieldset` fields, and a `fieldlist`'s static `field` template.

**Import path**

```ts
import { addDefaultValues, updateFormFields } from "#/components/form/helpers";
```

**Minimal example**

```ts
const fields = addDefaultValues(editAppointmentFields, {
  appointmentId: appointment.id,
  date: new Date(appointment.startAt),
  time: {
    startAt: formatTime(appointment.startAt),
    endAt: formatTime(appointment.endAt),
  },
});

const fieldsWithItems = updateFormFields(
  fields,
  ["offeringId"],
  "items",
  offerings.map((offering) => ({ label: offering.name, value: offering.id })),
);
```

**Key props/contract**

- `path` is a typed tuple. A leaf path such as `["offeringId"]` cannot be extended with
  another segment; nested paths are available only for groups, `fieldset` fields, and the
  `field` template of a `fieldlist`.
- `addDefaultValues(fields, defaultValues)` infers `defaultValues` from the field record,
  including nested groups and fieldsets. A fieldlist array sets its `defaultValue`; its first
  item also seeds the static template when that template is a fieldset or leaf field.
- A `fieldlist`'s static template can be updated with a path such as
  `["services", "field"]`; this changes the template used for newly rendered entries, not
  values already entered in the list.
- If the template is a `fieldset`, its nested fields can be addressed after `field`, for
  example `["services", "field", "name"]`.
- Nested path inference is deliberately bounded to six levels to keep editor autocomplete
  responsive and avoid recursive compiler instantiation errors.
- `property` and `value` are inferred from the field at the path, including optional
  properties such as `defaultValue`.
- The helper returns a cloned field record, so the static source record is not mutated.

**Real caller** — [`src/features/provider-app/appointments/editor.tsx`](../src/features/provider-app/appointments/editor.tsx)

## Structured field types

**What** — The `fieldset` and `fieldlist` field types, which nest a field record inside one
field (`fieldset`) or repeat a field as an add/remove list (`fieldlist`).

**When to use** — When the submitted value is genuinely nested: a start time that is a date
plus a time, a list of services, a list of testimonials. Use them when the shape of the data
is nested, not merely to visually group controls.

**When NOT to use** — Pure layout. A plain nested object with no `type` groups fields on
screen and flattens in the value; reach for that instead. Do not use `fieldlist` for a
fixed set of options, which is what `checkbox-group` and multi `select` are for.

**Import path**

```ts
import type { FieldRecord } from "#/components/form/config";
```

Both are field types written inside a field record, not components you import. Their
renderers live in [`src/components/form/fieldset.tsx`](../src/components/form/fieldset.tsx)
and [`src/components/form/fieldlist.tsx`](../src/components/form/fieldlist.tsx) and are
mounted by `Form` for you.

**Minimal example** — trimmed from
`src/features/provider-app/appointments/form.ts`:

```ts
startAt: {
  type: "fieldset",
  label: "Starts at",
  fields: {
    date: { type: "date", label: "Date", required: true },
    time: { type: "native-select", label: "Time", required: true, items: startTimeItems, defaultValue: "09:00" },
  },
},
```

and from `src/features/osteopathy/onboarding.form.ts`:

```ts
services: {
  type: "fieldlist",
  label: "Services offered",
  variant: "enhanced",
  field: {
    type: "fieldset",
    label: "Service",
    fields: {
      name: { type: "text", label: "Service name", required: true, placeholder: "e.g. Initial Consultation" },
    },
  },
},
```

**Key props/contract**

- `fieldset` takes `fields: FieldRecord` and produces a nested object under its own key.
  Unlike an untyped group, its key survives into the submitted value.
- `fieldlist` takes a required `label` and a single `field` template, and produces an array.
  Its `field` is commonly a `fieldset`, which yields an array of objects.
- `variant: "enhanced"` on a `fieldlist` selects the richer add/remove presentation.
- Neither accepts `placeholder`.
- Validation errors from inside these structures carry indexed, dotted paths such as
  `services.0.name`, which is exactly what `Form`'s `errors` prop is keyed by.
- `InferFormShape` follows both: a `fieldset` becomes an object, a `fieldlist` an array.

**Real caller** — [`src/features/provider-app/appointments/form.ts`](../src/features/provider-app/appointments/form.ts)

## `createServerFn` transport seam

**What** — The two-file convention that carries a call from the browser to the database:
`<slice>/functions.ts` holds the `createServerFn` transport adapters, `<slice>/server.ts`
holds the authenticated implementation.

**When to use** — Every server call a feature makes. Client components import from
`functions.ts` only.

**When NOT to use** — Do not import another slice's `server.ts`; each slice owns its own.
Do not put normalization, business rules, or database access in `functions.ts`, and do not
put transport concerns such as `getRequest()` in `server.ts`.

**Where it lives**

```ts
// <slice>/functions.ts
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { clientSchema } from "./form";
import { createClient } from "./server";
```

```ts
// <slice>/server.ts
import { requireOsteopathyProvider } from "../provider-access.server";
```

**Minimal example** — trimmed from `src/features/provider-app/clients/functions.ts` and
`server.ts`:

```ts
// functions.ts — transport and shape validation only
export const createClientFn = createServerFn({ method: "POST" })
  .validator(clientSchema)
  .handler(async ({ data }) => {
    const request = getRequest();
    return createClient(request.headers, data);
  });
```

```ts
// server.ts — auth, normalization, persistence
export async function createClient(headers: Headers, input: ClientFormInput) {
  const { providerId } = await requireOsteopathyProvider(headers);
  const normalized = normalizeClientInput(input);
  const [{ db }, { serviceProviderClientTable }] = await Promise.all([
    import("#/db"),
    import("#/db/schema"),
  ]);

  const [created] = await db.insert(serviceProviderClientTable).values({
    serviceProviderId: providerId,
    ...normalized,
  }).returning();

  if (!created) throw new Error("Unable to create client.");
  return created;
}
```

**Contract**

- `createServerFn({ method })` — `"GET"` for reads, `"POST"` for writes.
- `.validator(schema)` takes the slice's `defineForm` schema for form submissions, or a
  plain `zod` schema for ids and filters. This is the only place a payload is validated in
  transit, and the only place an error can be attached to a field. See
  [useFormServerMutation](#useformservermutation).
- The `.handler` calls `getRequest()` and passes `request.headers` into the `server.ts`
  function. It does nothing else.
- Every exported `server.ts` function takes `headers: Headers` as its first argument and
  calls `requireOsteopathyProvider(headers)` at the top. Nothing else authenticates.
- `server.ts` imports `#/db` and `#/db/schema` dynamically inside the function so the
  database never lands in a client bundle.
- Client code calls these through `useServerFn`, `useQuery`, or
  [useFormServerMutation](#useformservermutation) — never by importing `server.ts`.

**Real caller** — [`src/features/provider-app/clients/functions.ts`](../src/features/provider-app/clients/functions.ts)

## requireOsteopathyProvider

**What** — The server-side guard that resolves the signed-in user to their osteopathy
provider profile, returning the ids every query is scoped by.

**When to use** — At the top of every exported function in a provider-app slice's
`server.ts`, before any database work.

**When NOT to use** — Public, unauthenticated paths such as the directory and public
booking, which must serve signed-out visitors. Never call it from client code or from
`functions.ts`; it reads the session and the database.

**Import path**

```ts
import { requireOsteopathyProvider } from "#/features/provider-app/provider-access.server";
```

Inside the `provider-app` feature it is imported relatively, as
`from "../provider-access.server"`.

**Minimal example** — trimmed from `src/features/provider-app/clients/server.ts`:

```ts
export async function listClients(headers: Headers, filters: ClientListFilters = {}) {
  const { providerId } = await requireOsteopathyProvider(headers);
  const [{ db }, { serviceProviderClientTable }] = await Promise.all([
    import("#/db"),
    import("#/db/schema"),
  ]);

  const whereClauses = [eq(serviceProviderClientTable.serviceProviderId, providerId)];
  // ...
}
```

**Contract**

- Takes `headers: Headers` — the request headers forwarded from `functions.ts`.
- Resolves to `{ userId, providerId }`. `providerId` scopes every query; a query in a
  provider-app slice that does not filter by it is a bug.
- Throws a plain `Error` with user-facing copy rather than returning `null`: "Please sign in
  to continue." when there is no session, "Osteopathy service is not configured." when the
  service row is missing, and "No provider profile found. Complete onboarding first." when
  the user has no provider record. Those strings reach the user, so treat them as copy.
- Because it throws a pathless error, the message surfaces as a page-level message, never on
  a field. See [useFormServerMutation](#useformservermutation).
- It is authorization, not just authentication: a signed-in user without a provider profile
  is rejected.

**Real caller** — [`src/features/provider-app/clients/server.ts`](../src/features/provider-app/clients/server.ts)

## ModuleEmptyState

**What** — Centred, dashed-border placeholder panel for a provider-app surface that has no
content to show, with a title, a description, and an optional action.

**When to use** — A route that is a stub, or a module with nothing yet to display. It gives
every such surface the same shape.

**When NOT to use** — Loading and error states, which need their own treatment rather than
an empty panel. A list that is empty only because of an active filter, where the right
answer is to tell the user to clear the filter in place. It is also provider-app chrome, so
it does not belong on public marketing pages.

**Import path**

```ts
import { ModuleEmptyState } from "#/components/provider-app/module-empty-state";
```

**Minimal example** — trimmed from `src/routes/osteopathy/notifications.tsx`:

```tsx
<ModuleEmptyState
  title="Inbox"
  description="Client conversations will appear here. Messaging is not connected yet."
/>
```

**Key props/contract**

- `title: string` and `description: string` are both required. The title renders as the
  page heading, so a route using it should not render a second `h1`.
- `action?: React.ReactNode` — optional, rendered under the description. Pass a `Button`
  when there is a next step; omit it when there is nothing to do.
- It renders its own `section` with the panel styling and takes no `className`; wrap it if
  you need layout around it.

**Real caller** — [`src/routes/osteopathy/notifications.tsx`](../src/routes/osteopathy/notifications.tsx)

## One workflow end to end: creating a client

A trace of the seams joining up when a provider adds a client. Each step is one file and
links to the entry that owns its contract. For how the layers relate in general, see
[`docs/agents/frontend-development.md`](agents/frontend-development.md) `## Data Flow`.

1. [`src/features/provider-app/clients/form.ts`](../src/features/provider-app/clients/form.ts)
   declares `clientFields` and exports `clientSchema = defineForm(clientFields)`. One
   declaration serves both the rendered controls and the server-side validation. See
   [Form schema authoring](#form-schema-authoring).
2. [`src/features/provider-app/clients/editor.tsx`](../src/features/provider-app/clients/editor.tsx)
   renders `<Form fields={fields} errors={mutation.formErrors || undefined}>` and gets its
   submit handler from `useFormServerMutation(createClientFn)`. See [Form](#form) and
   [useFormServerMutation](#useformservermutation).
3. [`src/features/provider-app/clients/index.tsx`](../src/features/provider-app/clients/index.tsx)
   owns the list page and mounts the editor inside a `ResponsiveFormOverlay`, keyed so
   switching records resets the form. See
   [ResponsiveFormOverlay](#responsiveformoverlay).
4. [`src/features/provider-app/clients/functions.ts`](../src/features/provider-app/clients/functions.ts)
   exposes `createClientFn`, a `createServerFn({ method: "POST" }).validator(clientSchema)`
   whose handler forwards `getRequest().headers` and nothing else. See
   [`createServerFn` transport seam](#createserverfn-transport-seam).
5. [`src/features/provider-app/clients/server.ts`](../src/features/provider-app/clients/server.ts)
   runs `createClient`, which calls `requireOsteopathyProvider(headers)`, normalizes the
   input, and inserts the row scoped to `providerId`. See
   [requireOsteopathyProvider](#requireosteopathyprovider).
