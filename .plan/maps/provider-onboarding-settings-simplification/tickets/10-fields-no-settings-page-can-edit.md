---
type: grilling
blocked_by: []
claimed_by:
---
# Decide What Happens to Fields No Settings Page Can Edit

## Question

The settled direction moves everything an application does not strictly need into a post-approval checklist whose items link to the existing settings pages, so each thing has exactly one editor. [Map What Each Onboarding Field Feeds](01-what-each-onboarding-field-feeds.md) found that the rule cannot hold for four groups, because **no editor exists for them after onboarding**:

| Group | Fields | What exists today |
|---|---|---|
| Social links | platform and URL | Written only by the onboarding server; shown on the public profile; no settings form |
| Testimonials | client photo, name, message | Written only by onboarding; shown on the public profile only when there is a message; the Testimonials page is an empty stub ("not available yet") and the settings list links to it |
| Video testimonials | client name, video upload | Written only by onboarding; the upload is required per item; **never rendered** anywhere public |
| Buffer before and after | two durations | Read by booking when it checks a slot; no settings field edits them; both default to zero |

A checklist item for any of these would link to a page that does not exist, and a field removed from onboarding without a replacement editor becomes impossible to set at all. So each group needs its own answer. The options, per group:

1. **Keep it in onboarding.** It stays in the first run, at the cost of the very length this map is trying to remove, but nothing is lost. [Decide the Minimum an Application Must Contain](02-minimum-an-application-must-contain.md) has since cut the first run to 11 required fields plus optional credentials, so adding a group back needs a stronger reason than it did when this ticket was written.
2. **Build the editor, then move it to the checklist.** The direction holds in full, but the editor is new implementation work that the handoff must include, and this map does not build it.
3. **Drop it for now.** Remove it from onboarding and leave the capability absent until someone wants it. Cheapest, and right only where the field earns nothing today.

Likely answers differ by group, so do not decide them as one. Judgement calls to make:

- **Video testimonials** are collected, stored and never shown. Keeping a required upload that nothing displays is hard to defend; is the answer simply to drop them, or to finish the feature?
- **Testimonials** are shown and valued, and the stub page is already a known unfinished entry. Does the settings list keep a link to a page that says it is not available? That is ticket 03's decision, and the two answers must agree.
- **Buffers** default to zero and most providers never touch them. Is "no editor, default zero" acceptable, or do they belong on the Availability page?
- **Social links** are the cheapest to build an editor for and are visible on every profile. Is that enough to justify the work?
- **The rule going forward.** A field may join the checklist only if a settings page edits it. State that as a standing constraint so a later addition cannot reintroduce the gap.

This ticket decides *what happens*, not how an editor is built.

## Done when

Each of the four groups has a stated outcome: kept in onboarding, given an editor and moved, or dropped, with a reason. Every group that gets an editor is named as a required item for the implementation handoff. The video-testimonial question is settled. The Testimonials page's status is agreed with ticket 03. The standing rule that checklist items need an existing editor is written down.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
