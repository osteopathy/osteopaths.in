---
type: grilling
blocked_by: []
---
# Specify Email Semantic Behavior

## Question

What browser semantics should `variant: "email"` apply, and which validation responsibilities must remain explicit through existing `pattern` or `validator` configuration?

## Done when

The specification defines `type`, `inputMode`, `autoComplete`, keyboard behavior, and the rule that email format validation is not silently added by the shared field.

## Answer

`variant: "email"` renders a native email input with email input mode and autocomplete. It does not add implicit format validation; existing `pattern` and `validator` rules remain the explicit validation seam.
