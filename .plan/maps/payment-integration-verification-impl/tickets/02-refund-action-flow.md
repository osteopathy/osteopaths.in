---
type: task
blocked_by: [01]
---
# Implement provider-authorized full refunds

## Question
How should a provider initiate and confirm a full refund for a captured Route Payment while preserving ownership checks, idempotency, gateway authority, transfer reversal handling, immutable ledger entries, and client receipt/state updates?

## Done when
A provider-only refund action exists with explicit confirmation, idempotency, full-gross validation, Razorpay refund verification, safe retry behavior, transfer reversal handling, and tests for duplicate, unauthorized, late, and failed refunds.

## Answer
