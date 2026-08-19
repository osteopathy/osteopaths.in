---
type: grilling
blocked_by: []
---
# Define Payout and Ledger Contract

## Question

How are direct practitioner payments and platform-held balances represented, and what happens for weekly payouts, monthly payouts, failures, cancellations, and reconciliation?

## Answer

Platform-held payments create an immutable ledger entry at capture time. The ledger records gross amount, discount, refund, platform fee, practitioner payout amount, currency, and lifecycle status. Payable balances and payout history are calculated from these append-only entries, never from mutable Appointment or Offering data. Direct practitioner payments do not create a platform-held balance; weekly scheduled payouts are the default when the platform holds funds, with monthly payouts also supported.
