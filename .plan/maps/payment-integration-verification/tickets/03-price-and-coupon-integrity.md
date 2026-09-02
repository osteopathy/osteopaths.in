---
type: grilling
blocked_by: [02]
---
# Define Server-Side Price and Coupon Integrity

## Question
How is the payable amount derived and atomically persisted from the Offering/location snapshot and Coupon, including expiry time zones, usage limits under concurrency, duplicate codes per provider, rounding, zero-value payments, and prevention of client-supplied amount or discount tampering?

## Done when
The authoritative pricing algorithm, coupon identity/snapshot fields, transaction boundaries, uniqueness constraints, and zero-amount behavior are decided with negative cases covered.

## Ruled out

Route v1 excludes coupons and discount pricing by decision. The first release charges the full server-derived Offering price snapshot, so coupon validation, usage limits, coupon snapshots, and coupon concurrency are not part of this implementation route. Revisit as a separate scope when coupon-enabled Razorpay Orders are intentionally introduced.
