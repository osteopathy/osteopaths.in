---
type: grilling
blocked_by: [01, 03]
claimed_by:
---
# Decide the Error Taxonomy

## Question

This repo has exactly one error convention — `throw new Error("user-facing copy")` — and the survey counts roughly **342** such call sites across `src/features`. **Verify that count**, then confront what it means: a caller has no way to distinguish an expected domain rejection ("this slot is already booked") from a bug ("undefined is not a function"). Both arrive as the same type carrying a string that gets rendered to the user.

This is not accidental. `docs/styleguide.md` documents the design: a validator's issues carry a `path`, which is how an error lands on a form field, whereas "a plain `throw new Error(...)` from a slice's `server.ts` carries no path, so it never reaches a field. It surfaces only as `error`". `useFormServerMutation` was built around that split. So the convention works for the case it was designed for, and the question is whether it holds anywhere else.

Three signs it does not:

- **Three one-off error classes exist**, each defined independently and none recognized by the shared mapping: `BookingPolicyError` (`osteopathy/booking-domain.ts:42`), `BookingError` (`osteopathy/public-booking.server.ts:69` — a second, differently named booking error in a sibling file of the same slice), and `InvalidServiceTransitionError` (`admin/services/lifecycle.ts:38`). The survey reports they exist only for local `instanceof` checks in their own slices' tests, carrying no additional handling where they are thrown. Verify that, because if any of them *is* handled specially, the taxonomy already exists informally.
- **Guard errors are copy.** Ticket 04 establishes what the guard family throws; the styleguide says those strings reach the user verbatim. Any taxonomy must keep that property or explicitly change it.
- **Pass-through validators destroy the only field-error mechanism.** Ticket 03 decides whether those are legitimate; if they are, then some slices have no route by which an error can reach a field at all, and the taxonomy has to account for that.

**The decision.** Under this map's two levers, the answer cannot be "invent an error hierarchy" — that is a new abstraction and out of scope. So either one existing variant becomes canonical (the plain-`Error` convention wins and the three stray classes are retired, or one of them becomes the pattern for domain rejections), or a mechanical check enforces something about how errors are thrown. Decide which, and be honest if the verdict is "the current convention is adequate and the three classes are the anomaly" — that is a legitimate, valuable answer that closes the gap by deleting rather than adding.

## Done when

The count of plain throws and the claim that the three custom classes carry no special handling are both verified. A verdict states whether the plain-`Error` convention is canonical or is replaced by one of the existing variants, with the fate of all three classes stated. The interaction with guard copy (ticket 04) and with pass-through validators (ticket 03) is resolved rather than deferred. If the verdict is that no change is warranted, that is recorded as the answer with its reasoning, and the gap moves to Out of scope on the map.
