# Form Pattern

Use this pattern for all backend-submitted forms.

## Default Pattern

1. Define fields with `defineForm` in a feature-level `*.form.ts` file.
2. Submit through a server function (`createServerFn`) in `*.functions.ts`.
3. Use `useFormServerMutation` in route/page components.
4. Render global submit errors for backend/request failures.
5. Keep field-level validation in the form schema (required, validator, pattern, etc.).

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
