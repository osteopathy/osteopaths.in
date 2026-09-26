---
type: grilling
blocked_by: []
claimed_by:
---
# Set the Pattern Bar, the Styleguide Amendment, and Where Canonical Rules Live

## Question

Every other ticket on this map writes an answer of the form "variant X is canonical, documented at Y" or "a check at Z enforces it". None of them can write that answer until three things are fixed here.

**1. What qualifies as a pattern gap on this map.** The shipped `docs/styleguide.md` sets an inclusion bar of two or more callers in two or more distinct feature slices. That bar is descriptive: it asks "has this piece already proven itself?". This map is prescriptive and needs the opposite test — something closer to "is this problem solved more than one way, or solved from scratch repeatedly?". What is the exact test? Candidate shapes: N or more divergent implementations of one concern; any concern where the documented rule and the majority of real files disagree; any primitive copy-pasted rather than imported. Pick one and state its threshold, because the difference decides whether, for example, a one-liner duplicated 9 times (`serviceSlugSchema`) qualifies on duplication count alone.

**2. The amendment to the styleguide's inclusion bar, in its exact wording.** Charting fixed that this map may override that bar; this ticket writes the override. It must say what this map is permitted to document that the styleguide excluded — its excluded set names design tokens, Tailwind conventions, and `src/lib`/`src/hooks` utilities specifically — and must say what the *original* bar still governs, so a future contributor can tell an amendment from an erosion. Where does the amendment physically live: inside `docs/styleguide.md`, on the `codebase-styleguide` map, or in this map's ticket only?

**3. Where a canonical rule is documented.** There are at least three existing homes with different audiences: `docs/styleguide.md` (per-piece entries, "what does this do and when do I use it"), `docs/agents/frontend-development.md` (ownership and layering rules), and `AGENTS.md` (19 lines, pure index). `codebase-styleguide` ticket 08 already established the principle "a rule lives where the reader with that question arrives" and assigned 30 topics a single home each. Does a canonical *convention* — the database-import rule, an error taxonomy, a token set — get a styleguide entry, a section in a `docs/agents/**` file, or a new file? Note the constraint this creates: `docs/styleguide.md`'s entry anatomy (What / When to use / When NOT to use / Import path / Minimal example / Key props/contract / Real caller) fits a *piece*, and may not fit a *rule* at all.

Also settle the vocabulary question, since this map introduces engineering terms and `CONTEXT.md` is a product glossary that must stay free of implementation detail: is there a glossary for pattern names at all, and if so where?

## Done when

The pattern-gap test is stated with its threshold and is decidable by reading a file without asking anyone. The amendment's exact wording is written down, along with its location and what the original bar still governs. Each of the three rule-homes has a stated remit, such that any later ticket can name its answer's home without reopening this decision. The question of whether pattern vocabulary gets a glossary, and where, is answered yes-with-a-location or no-with-a-reason.
