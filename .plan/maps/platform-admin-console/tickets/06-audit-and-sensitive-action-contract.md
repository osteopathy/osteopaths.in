---
type: grilling
blocked_by: [01, 03, 05]
---
# Define Audit and Sensitive Action Contract

## Question

Which console actions produce audit events, what fields and redaction/retention rules apply, and how are sensitive or irreversible actions confirmed and surfaced on failure?

## Done when

Auditability and sensitive-action UX are specified for every first-release mutation and privileged read.

## Answer

Record all mutation attempts—successful, denied, validation/conflict, and infrastructure failure—as well as ownership transfers, role/scope changes, account controls, archives/disables, and Audit log access. Do not record routine list or dashboard reads as audit events. The console treats authentication status, memberships/invitations, provider configuration, and individual Client/Appointment details as ordinary reads under the existing centralized policy; no separate `sensitive.read` capability is introduced.

Never persist passwords, tokens, invitation URLs, session data, or full sensitive payloads. Audit records store actor and target IDs, operation, changed-field names, reason, and redacted/classified values. Keep immutable audit records for seven years, with documented legal/privacy erasure exceptions.

Mutations require request/correlation IDs and idempotency keys. Retries produce one logical audit event with attempt metadata and deduplication by actor, operation, target, and key. Mutations fail closed when audit intent cannot be durably persisted; reads remain available. Use a transactional outbox or equivalent atomic audit intent.

High-impact actions retain the ticket 05 authorization-only behavior: no extra typed-confirmation modal. They still require appropriate authorization, structured reason, impact validation, and an audit event, and must not partially complete.
