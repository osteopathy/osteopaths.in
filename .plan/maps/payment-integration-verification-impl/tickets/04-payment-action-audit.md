---
type: task
blocked_by: [02]
---
# Implement payment action auditability and workspace records

## Question
Which provider actions and gateway-driven changes must be recorded and surfaced across Payments, Appointments, Clients, and Inbox so financial responsibility and support investigations are traceable without exposing secrets or raw webhook payloads?

## Done when
Provider opt-in/opt-out, connection changes, refunds, transfer failures, reconciliation discrepancies, and payment state changes have redacted audit records and contextual provider workspace visibility. Authorization and redaction tests are included.

## Answer
