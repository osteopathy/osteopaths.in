---
type: grilling
blocked_by: []
---
# Specify Phone Input Integration

## Question

How should `variant: "phone"` integrate the ReUI `@reui/c-phone-input-7` component, including its installation/inspection, prop adapter, emitted string value, country behavior, accessibility wiring, and relationship to feature/server normalization?

## Done when

The specification resolves the exact component contract and adapter boundary, confirms the value shape remains a string, and states which formatting, validation, and normalization responsibilities remain outside shared Form infrastructure.

## Answer

`variant: "phone"` uses the ReUI phone input adapter installed at `src/components/reui/phone-input.tsx`. It emits a string through the existing field callback, exposes an accessible country selector, and leaves normalization and feature-owned validation to downstream code.
