---
type: grilling
blocked_by: []
---
# Define Refund Policy and Execution

## Question

What configurable cutoff and no-show rules should practitioners use, and how are provider cancellation, patient cancellation, no-show, and partial or already-paid cases executed and recorded?

## Answer

Refund policy is provider-configurable through three independent Payment settings:

- **Provider cancellation:** full refund by default.
- **Patient cancellation:** configurable cutoff; full refund before the cutoff and no refund after it by default.
- **No-show:** no refund by default, with an option to allow a full refund.

The first release supports full refunds only. Partial refunds are out of scope. Refunds apply only to captured payments, are recorded as immutable ledger entries, and do not rewrite the original Payment record.
