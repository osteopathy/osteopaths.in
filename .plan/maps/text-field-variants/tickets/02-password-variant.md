---
type: grilling
blocked_by: []
---
# Specify Password Variant Behavior

## Question

How should `variant: "password"` render and behave, including the required-by-default visibility toggle, accessible naming, autocomplete semantics, controlled value preservation, and opt-out behavior?

## Done when

The specification defines masking, show/hide interaction, keyboard and screen-reader behavior, `autoComplete` semantics, opt-out configuration if needed, and the unchanged Form callback contract.

## Answer

`variant: "password"` renders a controlled password input with `current-password` autocomplete and an accessible show/hide button. The button preserves the field id and value contract, is disabled with the field, and can be omitted with `showPasswordToggle: false`.
