# Product Growth Roadmap

## Destination

A single handoff map for the six canonical product issues in the provider growth roadmap. This map owns sequencing and cross-feature decisions; domain maps remain the detailed source for implementation contracts.

## Notes

- Tracker: Chartr/Wayfinder-compatible maps under `.plan/maps/`.
- Canonical product areas: Articles and public discovery; Inbox and conversations; Growth strategy and measurement; Client relationships, reputation, and Events; Booking and practice operations; Opportunities and Applications.
- Existing domain maps are refined before adding a new map. Do not duplicate resolved decisions; link to the existing ticket instead.
- Implementation should follow `docs/agents/frontend-development.md`, `docs/styleguide.md`, and `CONTEXT.md`.

## Decisions so far

- Keep six canonical roadmap issues; preserve finer-grained explorations as sub-issues or domain-map tickets.
- Prove provider activation and the public-profile-to-booking loop before scaling Events or Applications.
- Use existing schema seams and vertical slices before introducing platform-wide abstractions.

## Not yet specified

- The exact activation event contract and scorecard ownership.
- The cross-domain attribution contract from public content to booking.
- The product boundary between Client reputation and public proof.
- The validation threshold for expanding Opportunities and Applications.

## Out of scope

- A broad social feed, a marketplace before conversion is proven, and AI content generation before taxonomy and measurement are reliable.
