---
type: prototype
blocked_by: [01, 02]
claimed_by:
---
# Present Social Icons in the Contact Section

## Question

How should the qualifying social links be presented in the public profile's existing contact section across desktop and mobile, including the section label, 44px target size, accessible names, official platform colors, dark mode, hover/focus states, and the empty-state rule?

## Done when

The presentation decision gives a concrete responsive and accessible interaction contract for the social-link row without changing the surrounding contact or booking experience.

## Answer

- Render qualifying links as an optional `Find us online` block inside the existing contact section.
- Use 44px circular links with accessible platform labels, official Instagram, Facebook, and LinkedIn colors, visible focus states, hover states, and dark-mode contrast.
- Let the links wrap responsively on small screens and remain alongside the contact details on larger screens.
- Omit the block entirely when no qualifying social links remain after public-boundary filtering.
