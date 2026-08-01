# Define Provider Public Visibility

Type: grilling
Status: resolved
Blocked by:

## Question

What does the provider's active/non-active control mean and how should it behave? The current direction is that it controls public profile visibility, independently from appointment acceptance. Decide the user-facing states, directory behavior, public profile behavior, and whether existing `serviceProvider.isPublic` and `status` fields are sufficient.

## Answer

- The control is a simple public profile visibility toggle: visible or hidden.
- Visible providers appear in the public directory and their public `/$username` profile can be viewed when their provider status is active.
- Hidden providers do not appear in the directory and their public profile lookup is unavailable, even if their provider status remains active.
- This control does not pause appointment acceptance and does not change the provider lifecycle `status` field.
- The existing `serviceProvider.isPublic` field is sufficient for the phase-one contract; `status` remains an independent lifecycle/access state.
