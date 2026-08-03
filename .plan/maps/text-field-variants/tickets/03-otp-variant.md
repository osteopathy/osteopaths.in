---
type: grilling
blocked_by: []
---
# Specify OTP InputOTP Integration

## Question

How should `variant: "otp"` integrate the shadcn Input OTP component while keeping one string value, reusing `maxLength`/`minLength`/`pattern`, and preserving the shared Form field contract?

## Done when

The specification defines the component adapter, required and optional field props, value/change/blur behavior, length semantics, numeric/mobile hints, error and label linkage, and compatibility with controlled defaults.

## Answer

`variant: "otp"` renders the shared shadcn Input OTP component as one controlled string. `maxLength`, `minLength`, and `pattern` are reused; numeric input and `one-time-code` autocomplete are applied, and the field label/error attributes remain attached to the input.
