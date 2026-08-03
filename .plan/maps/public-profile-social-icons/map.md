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
- [Define Social Icon and URL Safety Mapping](tickets/02-social-icon-and-url-safety.md) — supported links use Hugeicons and safe external navigation; invalid or unsupported records are omitted.
- [Present Social Icons in the Contact Section](tickets/03-contact-section-presentation.md) — qualifying links appear as responsive, accessible, platform-colored circular links in an optional contact-section block.

## Not yet specified

## Out of scope

- Adding or changing onboarding fields for social links.
- Per-link privacy controls.
- Public icons for Website, YouTube, X/Twitter, TikTok, or future platforms.
- Replacing the existing icon library or redesigning the rest of the public profile.
