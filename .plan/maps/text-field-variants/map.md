# Text Field Variants

## Destination

Produce a handoff-ready specification for a typed `variant` API on shared `type: "text"` form fields, covering supported variants, behavior, typing, rendering, accessibility, validation, compatibility, and deferred test expectations.

## Notes

- Domain: shared form infrastructure.
- Consult `CONTEXT.md`, `src/components/form/PATTERN.md`, and `.github/instructions/frontend-development.instructions.md`.
- Keep `type: "text"` as the data/control family; variants express semantic input modes.
- This map records decisions only. Implementation and writing tests are downstream; test expectations should still be specified.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Define the Typed Text Variant Contract](tickets/01-text-variant-contract.md) — text fields support an optional typed `default`, `password`, `email`, `otp`, or `phone` variant without creating new field types.
- [Specify Password Variant Behavior](tickets/02-password-variant.md) — password fields mask values and provide an accessible visibility toggle by default, with `showPasswordToggle` as the opt-out.
- [Specify OTP InputOTP Integration](tickets/03-otp-variant.md) — OTP fields use the shared Input OTP component with one string value, existing length/pattern constraints, and numeric one-time-code semantics.
- [Specify Phone Input Integration](tickets/04-phone-variant.md) — phone fields use the ReUI phone adapter and continue emitting strings while feature/server code owns normalization.
- [Specify Email Semantic Behavior](tickets/05-email-variant.md) — email fields use browser email semantics without implicit shared validation.
- [Define Compatibility and Handoff Acceptance](tickets/06-handoff-acceptance-contract.md) — omitted text fields remain unchanged; accessibility and downstream verification expectations are preserved while test implementation is deferred.

## Not yet specified

- Future variants beyond the initial closed set.

## Out of scope

- Writing or adding automated tests in this effort; test expectations remain part of the downstream specification.
- Introducing new top-level field types for password, email, OTP, or phone.
- Changing server-side phone normalization or feature-owned validation rules.
