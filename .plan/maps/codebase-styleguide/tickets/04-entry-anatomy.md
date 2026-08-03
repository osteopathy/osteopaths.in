---
type: grilling
blocked_by: [03]
---
# Define the Anatomy of One Styleguide Entry

## Question

What sections does a single styleguide entry always carry, and what is deliberately excluded from it?

## Done when

The specification lists the required sections (for example: what it is, when to use it, when not to, import path, minimal usage, the props/contract worth knowing, and links to real callers) and states which details stay in source or in the existing docs rather than being restated in the entry.

## Answer

Each entry contains: **What** (one-line definition) | **When to use** (quick criteria) | **When NOT to use** (the wrong-tool cases and what to reach for instead) | **Import path** | **Minimal example** (runnable code trimmed from a real caller, length set by the piece) | **Key props/contract** (bulleted essentials, including non-prop contract facts) | **Real caller link** (one feature slice using it). Excluded: deep implementation, testing patterns, advanced edge cases — those live in PATTERN.md or the source.

Corrected after the ticket 05 exemplar: `When NOT to use` is required (it carried the most weight in both exemplar entries), `Key props` is widened to `Key props/contract`, the 5–10 line example budget is dropped, and the caller link may point at a slice rather than a single file.
