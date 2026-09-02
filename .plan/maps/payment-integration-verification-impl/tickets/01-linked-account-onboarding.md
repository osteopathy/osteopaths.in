---
type: task
blocked_by: []

---
# Implement approved Razorpay Linked Account onboarding

## Question
What is the approved Razorpay Linked Account onboarding/OAuth and callback contract, and how should it be implemented so a provider can opt in only after account creation, with server-authoritative activation and no KYC or bank data stored by this application?

## Done when
The provider can start onboarding from Settings → Payments, return through a verified callback, and reach an active environment-isolated Route connection only after Razorpay confirms activation. Missing credentials, invalid state, replayed callbacks, and incomplete onboarding fail closed. Tests cover authorization, state/nonce protection, callback handling, and the default disabled state for newly created providers.

## Blocked

Razorpay’s public Route documentation describes two relevant paths: direct Linked Account creation through `/v2/accounts` followed by stakeholder and Route product-configuration APIs, or Technology Partner OAuth. Direct API onboarding requires KYC/bank details and would violate this app’s agreed boundary. OAuth requires Razorpay Technology Partner approval and an application/client configuration that is not present in this repository. Do not implement a guessed callback, synthetic activation, or local KYC form.

Prerequisite to resume: obtain Razorpay Technology Partner approval and the exact OAuth redirect, scopes, token, and account-activation contract for the production/test environments. Then implement the server-side state/nonce-protected callback and map Razorpay’s authoritative activation state to the existing connection record.

## Answer
