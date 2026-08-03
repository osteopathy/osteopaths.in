# Public Profile Social Icons

## Destination

The `/$username` public profile displays configured Instagram, Facebook, and LinkedIn links as accessible, platform-colored icons in the contact section, using the existing social-link records and safe external-link behavior.

## Notes

- Domain: service provider public presence.
- Consult `CONTEXT.md` for the canonical terms `public profile` and `social link`.
- Consult `.github/instructions/frontend-development.instructions.md` for frontend boundaries and accessibility expectations.
- This map records decisions only. Implementation, automated tests, and deployment are downstream unless a ticket explicitly says otherwise.

## Decisions so far

<!-- Closed tickets are added here as one-line gists with links to their detail. -->

- [Expose Selected Social Links in the Public Profile Contract](tickets/01-public-social-link-contract.md) — the public response returns persisted Instagram, Facebook, and LinkedIn links in saved order after public-boundary filtering.

## Not yet specified

- The exact icon mapping and invalid-record handling are not settled until the safety ticket is resolved.

## Out of scope

- Adding or changing onboarding fields for social links.
- Per-link privacy controls.
- Public icons for Website, YouTube, X/Twitter, TikTok, or future platforms.
- Replacing the existing icon library or redesigning the rest of the public profile.
