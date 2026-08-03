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

Each entry contains: **What** (one-line definition) | **When to use** (quick criteria) | **Import path** | **Minimal example** (5–10 lines of runnable code) | **Key props/contract** (bulleted essentials) | **Real caller link** (one feature using it). Excluded: deep implementation, testing patterns, advanced edge cases — those live in PATTERN.md or the source.
