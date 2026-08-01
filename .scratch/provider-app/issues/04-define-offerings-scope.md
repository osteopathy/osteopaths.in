# Define offerings scope

Type: grilling
Status: open

## Question

What does "end-to-end offerings" mean? The `offering.ts` schema exists under `src/db/schema/service/provider/`, but the feature is undefined:

- Which fields does a provider manage (name, duration, price, description, …) and does the existing schema cover them?
- Is pricing in scope, and in what form (fixed, range, currency handling)?
- Do offerings surface on the public `/$username` profile in this effort, or provider-side only?
- Any ordering/visibility controls (draft vs. published, sort order)?

Resolved by a grilling session with the human; the answer defines the acceptance criteria for the offerings execution ticket.
