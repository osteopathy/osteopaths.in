---
type: grilling
blocked_by: [01]
---
# Representing a price-shared-by-provider Offering
## Question

How should a real, immediately bookable Offering with an internal zero price represent and display a price that clients should not see as “Free”?
## Done when

The domain meaning, persistence shape, validation rules, public profile rendering, booking-dialog rendering, and provider editing behavior for “Price shared by provider” are specified.
## Answer

The Offering has an explicit `isPriceSharedByProvider` state, persisted with the
Offering and editable by the provider. A price-shared Offering remains bookable and
retains its internal numeric price for compatibility, but public profile cards,
booking selectors, and booking handoffs display **“Price shared by provider”** rather
than “Free” or a numeric amount. Ordinary zero-priced Offerings without this flag
continue to display their numeric price.
