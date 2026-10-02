---
type: grilling
blocked_by: [02]
claimed_by:
---
# Decide How Onboarding and Settings Share Field Definitions

## Question

The settled direction is "one editor per thing". For everything that moves out of onboarding into the checklist, that is easy: the settings page is the only editor. But some fields stay in the short first run *and* have a settings page too — a provider's name, photo, description, and their primary address are asked in onboarding and can be changed later under Public profile and Locations. Today those are separate field definitions: onboarding's live in `onboarding.form.ts`, settings' in `profile-settings/form.ts` and `availability-form.ts`. Two definitions of one field drift apart, and drift is exactly how a provider ends up with a different label, a different limit, or a different validation rule on the same piece of data depending on which screen they used.

Decide how the fields that remain in both places are kept in step.

- **Which fields are in both.** [Decide the Minimum an Application Must Contain](02-minimum-an-application-must-contain.md) fixed the first run, so the starting set is known: profile photo, the address (street, country, state, city), public contact phone, years in practice, hours, and credentials (name, issuer, document). Hours are the awkward one: the first run asks the simple form (opens, closes, working days) while the Availability page edits weekly windows, so confirm whether they truly share a definition or only a destination. The old ticket text follows. This is a measured list, not an estimate, taken from ticket 01's table and the settings pages.
- **Where a shared definition lives**, and how each surface takes what it needs from it. The form system already supports building a record from another with helpers; the question is whether onboarding picks a subset of the settings definitions, settings extends onboarding's, or both import from a third place.
- **What may differ legitimately.** Onboarding may want softer wording, a required flag, or a placeholder that settings does not. State which properties a surface may override and which are fixed.
- **Whether the rule is checked.** One of the two permitted levers on the related [Canonical Codebase Patterns](../../canonical-codebase-patterns/map.md) map is a mechanical check. It already found the same failure on a smaller scale: a predicate duplicated three times with divergent meanings. Decide whether a test asserting "no field is defined twice" belongs here, and whether it is a check this map specifies or one it leaves to that map's handoff.
- **Server-side shape.** Onboarding writes to an application's draft columns while settings writes to the provider row. The two paths validate the same field twice. Decide whether they share a validator, which is the part of "one editor" that the form definitions alone do not give.

This ticket takes the form system as it is and does not redesign it.

## Done when

The fields that live in both surfaces are listed. A single home for each shared definition is chosen, with the mechanism by which each surface draws on it. The permitted differences between surfaces are stated. The question of a mechanical check is settled either by specifying it or by explicitly handing it to the other map. The server-side validation question has an answer.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
