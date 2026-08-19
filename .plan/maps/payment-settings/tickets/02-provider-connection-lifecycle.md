---
type: grilling
blocked_by: []
---
# Define Payment Provider Connection Lifecycle

## Question

What connection, verification, disconnection, and active-provider rules apply when a service provider selects one account-wide provider from the provider list?

## Answer

The account-wide active provider must be verified before payment collection is enabled. If the provider disconnects or fails verification, new payment collection is disabled immediately, while historical Payment and Payout records and existing Appointments remain valid. Collection resumes only after the practitioner reconnects or selects another verified provider.
