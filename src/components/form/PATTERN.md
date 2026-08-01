# Form Pattern

Use this pattern for structured editing workflows.

## Default Pattern

1. Define fields with `defineForm` or a field factory in a feature-owned `form.ts` or `*.form.ts` file.
2. Submit backend writes through a server function (`createServerFn`) in `functions.ts` or `*.functions.ts`.
3. Use `useFormServerMutation` for direct submissions, or a feature-owned React Query workflow hook when the editor participates in cached CRUD.
4. Render global submit errors for backend/request failures.
5. Keep field-level validation in the form schema (required, validator, pattern, etc.).
6. Keep TanStack route files registration-only; render the Form from feature presentation.

## Standard Wiring

```tsx
const { onSubmit, error, formErrors, isPending } = useFormServerMutation(serverFn, {
  onSuccess: async () => {
    // navigate / invalidate query
  },
})

async function handleSubmit(data: Payload) {
  await onSubmit(data)
}

<Form
  fields={schema.fields}
  errors={formErrors || undefined}
  onSubmit={handleSubmit}
>
  {error ? <p>{error}</p> : null}
  <button type="submit" disabled={isPending}>
    {isPending ? 'Submitting...' : 'Submit'}
  </button>
</Form>
```

## Edge Cases

For custom backend responses, map server errors to form errors:

```tsx
useFormServerMutation(serverFn, {
  mapErrorToFormErrors: (error) => {
    // return { fieldPath: ['message'] } when backend returns field-specific issues
    return null
  }
})
```

Use custom UI only for minor UX edge cases; keep the submission flow through this hook.

## Presentation

Use `ResponsiveFormOverlay` for focused create/edit workflows. It renders a Dialog on larger screens and a Drawer on small screens while keeping the same Form instance and submission behavior.

Keep long, page-defining workflows full-page. Use `AlertDialog` separately for destructive confirmation.

See `docs/agents/frontend-development.md` for ownership, vertical-slice structure, and use-case examples.
