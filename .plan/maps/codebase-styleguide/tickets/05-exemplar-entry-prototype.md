---
type: prototype
blocked_by: [02, 04]
---
# Draft an Exemplar Entry for Form and ResponsiveFormOverlay

## Question

Does the chosen entry anatomy actually read well for the hardest case — the Form abstraction with its `ResponsiveFormOverlay` presentation and schema-validation plumbing?

## Done when

A rough exemplar entry is saved under this map's `assets/`, the human has reacted to it, and any resulting corrections to the entry anatomy are recorded.

## Answer

The exemplar exists at [`assets/exemplar-entry-form.md`](../assets/exemplar-entry-form.md), covering `Form` and `ResponsiveFormOverlay` with real imports, real prop names, and code copied from `src/features/provider-app/clients/`.

**What it proved**

- The anatomy holds for the hardest case. `Form` + `ResponsiveFormOverlay` fit as **two entries**, not one: they have separate contracts and separate "when not to use" lines. The styleguide documents pieces, not workflows.
- The 5–10 line "minimal example" budget is wrong for `Form`. A faithful example needs two files (feature-owned field record plus the editor that renders it), roughly 30 lines. Budget should be "as short as a real caller allows", not a line count.
- Schema and validation plumbing (`defineForm`, `InferFormShape`, `useFormServerMutation`) do not need their own entries. They appear inside the `Form` entry's import block and example. Trying to split them produced entries with no standalone meaning.

**Corrections the anatomy needs**

1. **`When NOT to use` is required, not optional.** It carried the most weight in both entries and is what actually prevents duplicate patterns — the stated job of the styleguide. Ticket 04 dropped it; restore it as a mandatory section.
2. **Rename `Key props` to `Key props/contract`** and allow non-prop contract items. The load-bearing facts were not props: pass `fields`, not the `defineForm` result; mount the overlay child with a `key`; the overlay has no trigger slot and no size escape hatch.
3. **Drop the fixed line count on `Minimal example`.** Require fidelity to a real caller instead; a trimmed-but-real example beats a short invented one.
4. **`Real caller link` should permit a directory**, not just one file. The clients slice (`form.ts` + `editor.tsx` + `index.tsx`) is the unit worth reading; a single file link loses the wiring.

Resulting anatomy: **What | When to use | When NOT to use | Import path | Minimal example | Key props/contract | Real caller link**.
