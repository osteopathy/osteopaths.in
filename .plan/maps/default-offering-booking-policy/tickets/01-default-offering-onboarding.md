---
type: grilling
blocked_by: []
---
# Defining the default Offering created during onboarding
## Question

What exact Offering should onboarding create for a new provider, which fields should default, and how should the provider be told that it is a real editable Offering rather than incidental metadata?
## Done when

The Offering name, duration, internal price/currency behavior, location linkage, initial visibility/bookability, and provider-facing explanation are specified.
## Answer

Onboarding creates a real, immediately bookable **Osteopathy Consultation** Offering
for every new provider. It is linked to the primary Practice location, defaults to
60 minutes, uses INR with an internal price of zero, and is marked as price-shared
by the provider. Any provider-supplied Offerings are retained and ordered after the
default. The provider can edit the default like any other Offering.
