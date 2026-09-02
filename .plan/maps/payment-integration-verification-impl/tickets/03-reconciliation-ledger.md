---
type: task
blocked_by: [01, 02]
---
# Implement transfer, refund, and daily reconciliation

## Question
How should Route transfer/refund events and scheduled reconciliation repair local Payment, PaymentTransfer, ledger, Appointment, and receipt state when events are delayed, duplicated, out of order, or missing?

## Done when
Capture, transfer, reversal, and refund ledger entries are immutable and idempotent; a daily reconciliation job compares authoritative Razorpay state, records discrepancies, retries safe repairs, and emits actionable failures without storing raw gateway payloads.

## Answer
