# Define offerings scope

Type: grilling
Status: resolved

## Question

What does "end-to-end offerings" mean? The `offering.ts` schema exists under `src/db/schema/service/provider/`, but the feature is undefined:

- Which fields does a provider manage (name, duration, price, description, …) and does the existing schema cover them?
- Is pricing in scope, and in what form (fixed, range, currency handling)?
- Do offerings surface on the public `/$username` profile in this effort, or provider-side only?
- Any ordering/visibility controls (draft vs. published, sort order)?

## Answer

This effort defines "end-to-end offerings" as a provider-managed consultation catalog that is editable in `/app` and visible on the public `/$username` profile.

- Provider-managed fields: `name`, `description`, `durationMinutes`, `price`, `currency`, and `sortOrder`. The existing schema already covers all of these fields in `src/db/schema/service/provider/offering.ts`, so no new schema shape is needed for this iteration.
- Pricing is in scope, but only as simple fixed-price offerings. The acceptance criteria should support a numeric price plus a currency code per offering. This iteration does not need price ranges, tiered pricing, discounts, or free-session variants.
- Offerings should surface on the public profile. The provider can manage them in `/app`, and the same data should render on the public `/$username` profile as part of the feature.
- Ordering is in scope; visibility state is not. Use the existing `sortOrder` field for presentation order. Do not add draft/published or hidden/visible controls in this ticket; offerings are effectively published when they exist for a provider.

Acceptance criteria for the execution ticket:
1. A provider can create, update, and delete offerings from `/app/offerings`.
2. The editor captures the fields above, including duration, fixed price, and currency.
3. Offerings render on the public profile in the order defined by `sortOrder`.
4. No draft/published workflow or complex pricing model is required for this iteration.
