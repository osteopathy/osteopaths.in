---
type: grilling
blocked_by: []
claimed_by:
---
# Expose Selected Social Links in the Public Profile Contract

## Question

How should the public profile data contract expose the provider's configured Instagram, Facebook, and LinkedIn social links, given that persisted social-link records exist but the public username endpoint currently returns no social links?

## Done when

The contract decision names the response shape, selection and ordering rules, and the boundary between persisted provider data and public-profile presentation.

## Answer

- The public profile response exposes a top-level `socialLinks` array.
- It contains only persisted Instagram, Facebook, and LinkedIn records, preserving their `sortOrder`.
- Public-profile filtering and URL safety happen at the public data boundary; onboarding storage and editing remain unchanged.
