---
type: grilling
blocked_by: [10, 11, 12]
---
# Resolve Lifecycle and Audit Consistency

## Question

Which canonical provider lifecycle label and audit-reason requirement resolve the contradictions between the workflow, dashboard, and audit contracts?

## Done when

Provider status predicates, lifecycle vocabulary, audit reason capture, and destructive-action boundaries use one consistent contract.

## Answer

Use `inactive` as the canonical provider lifecycle label. Providers use `pending`, `active`, `inactive`, and `suspended`; `inactive` means temporarily paused and not accepting new activity. Organizations, Teams, Services, and Offerings use `active` and terminal `archived`. Any existing `archived` provider data is a migration/compatibility concern, not a second product state.

Ordinary mutations and denied/failed attempts require no human-entered reason. High-impact actions—account controls, ownership or role changes, archive/disable, and erasure—require a controlled reason code without mandatory free text. System metadata remains sufficient for denied and failed attempts.

Archive is terminal and non-restorable while preserving history. Suspend/disable remains reversible through Better Auth. Hard deletion is never routine console behavior: it is limited to unreferenced setup records or Legal/Privacy-approved erasure executed by a designated platform-admin with redacted evidence.
