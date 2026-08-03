---
type: grilling
blocked_by: [06]
---
# Decide How Server-Side Seams Are Documented

## Question

How does the styleguide cover the server-side half — `createServerFn` transport adapters, the authenticated feature implementation, provider-access guards, and validation-error mapping back into Form errors — when these are patterns and conventions rather than importable components?

## Done when

The specification states whether server-side material is entries, a separate pattern section, or a different anatomy; and it fixes how the client/server boundary of one workflow is presented in a single place a reader can follow end to end.

## Answer

### 1. Server-side material stays regular entries, with two section substitutions

No separate pattern section and no second anatomy. The two server-side pieces fixed by ticket 06 — the `createServerFn` transport seam (9 callers) and `requireOsteopathyProvider` (6 callers) — earned entries under the same inclusion test as `Form`, and a reader looking for "how do I call the server" should find it in the same list, not in an appendix. A parallel section would split the styleguide by implementation location rather than by the question a reader arrives with.

Two of the seven sections from ticket 04 are substituted when a piece is a convention rather than an import:

- **`Import path` → `Where it lives`** for the transport seam only. There is nothing to import: the entry names the file convention (`<slice>/functions.ts` holding `createServerFn`, `<slice>/server.ts` holding the implementation) and the imports each file makes (`createServerFn` and `getRequest` from `@tanstack/react-start`, the field record's `defineForm` schema as the `.validator()`). `requireOsteopathyProvider` is a real import and keeps `Import path` unchanged.
- **`Key props/contract` → `Contract`.** Already permitted by ticket 04's widening. The load-bearing facts here are rules, not props: `functions.ts` does transport and shape-validation only and never touches the database; `server.ts` takes `headers: Headers` as its first argument and calls `requireOsteopathyProvider(headers)` at the top of every exported function; the guard returns `{ userId, providerId }` and every query is scoped by `providerId`; the guard throws plain `Error` with user-facing copy ("Please sign in to continue.", "No provider profile found. Complete onboarding first.").

`When NOT to use` remains mandatory and is where the vertical-slice rule is enforced: do not import another slice's `server.ts`, and do not put normalization or persistence in `functions.ts`.

### 2. One walkthrough: creating a client, placed after all entries

`docs/styleguide.md` presents **provider-app → clients → create** end to end, in a final section titled **"One workflow end to end: creating a client"**, sitting after the eight entries and before the maintenance section.

That workflow is chosen because it is the only one that touches all four things a reader needs wired at once and nothing they don't: `clients/form.ts` (field record + `defineForm`) → `clients/editor.tsx` (`Form` + `useFormServerMutation(createClientFn)`) → `clients/index.tsx` (`ResponsiveFormOverlay`) → `clients/functions.ts` (`createServerFn({ method: "POST" }).validator(clientSchema)`) → `clients/server.ts` (`createClient`, `normalizeClientInput`, `requireOsteopathyProvider`). Onboarding and public-booking are larger and carry osteopathy-specific concerns; the profile-settings pages skip the overlay.

Placement is after the entries, not interleaved, because entries are lookup material read one at a time and the walkthrough is read once. It is a **trace, not a tutorial**: five numbered steps, each one file, each linking back to the relevant entry rather than restating its contract. Ticket 05 established that the styleguide documents pieces, not workflows; this section is the single exception, and it exists only to show the seams joining up.

### 3. The error-mapping contract is stated once, in the `useFormServerMutation` entry

Its `Contract` bullets are the only place the client/server error boundary is described. Both server-side entries and the walkthrough link to it; neither restates it.

What that one place says:

- The server function's `.validator(schema)` produces issues carrying `path` arrays. `useFormServerMutation` joins each `path` with `.` into a dotted field key and returns them as `formErrors`, which the caller passes to `Form` as `errors={mutation.formErrors || undefined}`. Dotted keys are what make nested `fieldset`/`fieldlist` paths land on the right control.
- A plain `throw new Error("...")` from `server.ts` has no path, so it **never** reaches a field. It surfaces only as `mutation.error`, a string the caller must render itself (see `editor.tsx`'s `text-destructive` line). This is the fact contributors get wrong: to attach a message to a field, fail in the validator schema, not in the implementation.
- Escape hatches for non-standard error shapes: `mapErrorToFormErrors` and `getErrorMessage`.

The `Form` entry's existing `errors?: FormErrors` bullet stays a one-line pointer to this entry, and `src/components/form/validator.ts` remains the source for `FormErrors` itself.
