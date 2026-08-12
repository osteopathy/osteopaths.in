# Default Offering Booking Policy

## Destination

Define the product policy and handoff-ready specification for profiles that have office hours but no configured Offering, so future onboarding produces a meaningful bookable experience without misleading clients.

## Notes

Domain: client booking and provider onboarding. Consult `CONTEXT.md`, `docs/agents/domain.md`, and the public-booking/provider onboarding code. Use the canonical term **Offering**, not metadata. The confirmed direction is to create a real, immediately bookable default Offering for future onboarding, while existing providers are not backfilled.

## Decisions so far

- [Defining the default Offering created during onboarding](tickets/01-default-offering-onboarding.md) — New providers receive an immediately bookable 60-minute default Offering linked to the primary Practice location.
- [Representing a price-shared-by-provider Offering](tickets/02-hidden-price-representation.md) — An explicit price-sharing state hides the numeric price publicly without making the Offering unbookable.
- [Handling deletion of the last Offering](tickets/03-last-offering-lifecycle.md) — Removing the last Offering requires informed confirmation and pauses public booking until another is added or enabled.
- [Explaining profiles without an Offering](tickets/04-no-offering-public-experience.md) — No-Offering profiles show setup-specific messaging and direct contact fallback instead of ordinary availability messaging.

## Not yet specified

No remaining decisions are specified on this map.

## Out of scope

- Automatically backfilling existing providers who have office hours but no Offering; they remain unchanged until they configure an Offering themselves.
