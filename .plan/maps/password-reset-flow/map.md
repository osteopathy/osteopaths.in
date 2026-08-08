# Better Auth Password Reset Flow

## Destination

A working, end-to-end Better Auth password-reset flow using Cloudflare Email Service, including request, token reset, success, and invalid/expired-token states.

## Notes

- Domain: authenticated User password recovery.
- Consult `CONTEXT.md`, `docs/agents/domain.md`, `docs/agents/frontend-development.md`, and `docs/styleguide.md`.
- Use Cloudflare Email Service's Workers `send_email` binding with `no-reply@osteopaths.in`.
- Use Better Auth defaults for reset-token expiry, password validation, and request protections.
- Revoke existing sessions after reset and redirect to sign-in.
- This map carries implementation because the destination is working code.

## Decisions so far

- Complete recovery journey — request, reset, success, and invalid/expired-token states.
- Cloudflare Email Service Workers binding is the delivery mechanism.
- Reset pages use `/forgot-password` and `/reset-password`.
- Reset emails use branded HTML plus a plain-text alternative.

## Not yet specified

- Exact Cloudflare binding configuration location and environment typing.
- Better Auth callback wiring and the precise client API shape supported by the installed version.
- Final visual copy and component composition for the two public routes.
- Targeted test coverage and any deployment configuration required by the current Wrangler setup.

## Out of scope

- Changing sign-up, onboarding, or general account creation behavior.
- Adding a separate email provider or password-management service.
- Building an authenticated password-change/settings experience.
