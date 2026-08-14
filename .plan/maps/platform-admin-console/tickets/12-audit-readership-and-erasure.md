---
type: grilling
blocked_by: [06]
---
# Define Audit Readership and Erasure

## Question

Who may read Audit log records, how are reasons captured, what actions count as high-impact, and who owns documented legal/privacy erasure exceptions?

## Done when

Audit visibility, reason capture, high-impact coverage, and erasure ownership are explicit and enforceable.

## Answer

Audit log readership is restricted to platform-admin. Support/operator and analyst cannot read Audit log records or export them. Audit log access remains auditable, and the redaction/retention rules from ticket 06 apply.

Ordinary mutation attempts do not require a reason code or free-text rationale, and denied/failed attempts may use system-generated metadata only. High-impact account controls, ownership or role changes, archive/disable, and erasure require a controlled reason code without mandatory free text. No additional confirmation UI is introduced beyond authorization and atomic completion.

Legal/Privacy approves erasure exceptions. A designated platform-admin executes the approved erasure and preserves evidence; support/operator may submit a request but cannot approve or execute it. Erasure must retain only minimal redacted audit metadata or a documented tombstone.
