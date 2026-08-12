---
type: grilling
blocked_by: [01, 02]
---
# Handling deletion of the last Offering
## Question

What should happen when a provider edits or deletes the default Offering, especially when it becomes the last remaining Offering and public booking would otherwise have no service to request?
## Done when

Edit, delete, public-booking availability, provider warnings, and recovery/setup behavior are specified for zero, one, and multiple Offerings.
## Answer

Providers may edit or delete any Offering. Deleting the last Offering is allowed when
there are no active appointment references, but it immediately pauses public online
booking: the public profile removes its booking action and explains that offerings are
being updated, with contact details as the fallback. Before proceeding, the provider
must explicitly confirm “Delete and pause booking”; cancel keeps the Offering unchanged.
The provider then receives a prominent empty state with an “Add an offering” recovery
action. Removing the final enabled Offering from a Practice location uses the same
informed confirmation. Adding or enabling an Offering restores public booking.
