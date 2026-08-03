---
type: grilling
blocked_by: []
---
# Define the Typed Text Variant Contract

## Question

What is the complete public contract for `type: "text"` variants, including the closed variant union, omission/default behavior, shared props, and compatibility with the existing unconstrained `BaseFieldType.variant` and `fieldlist` variant?

## Done when

The specification names the supported variants as `default`, `password`, `email`, `otp`, and `phone`; keeps `variant` optional; preserves omitted-field behavior; and states the exact type boundary for text fields versus unrelated field variants.

## Answer

`type: "text"` now accepts the optional typed variants `default`, `password`, `email`, `otp`, and `phone`. The omitted variant remains the existing plain text input, while unrelated field-specific variants such as `fieldlist`'s `enhanced` value remain separate.
