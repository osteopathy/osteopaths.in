---
type: task
blocked_by: []
claimed_by:
---
# Content editors

## Question

Onboarding was the only place social links, testimonials and video testimonials were ever entered; no settings page edits them, and the Testimonials page is an empty stub ("not available yet"). Build a settings editor for each of the three. Show video testimonials on the public profile next to written testimonials, which they never were. Social links appear on the public profile already; confirm the editor's changes show there.

## Done when

A provider can add, edit, remove and reorder social links; add, edit and remove written testimonials and video testimonials; and a video testimonial appears on their public profile. The Testimonials stub is gone. Each has a test.

## Answer

Built on 2026-10-03.

- **Testimonials page:** the "not available yet" stub is replaced. A provider can add, edit and remove written testimonials (name, optional photo, message) and video testimonials (name, uploaded video). A testimonial stays written or video once created.
- **Social links:** an "Online presence" section on the Public Details page adds, edits, removes and reorders links (Up and Down buttons). **Only Instagram, Facebook and LinkedIn can be added, because the public profile has only ever shown those three;** onboarding also stored website, YouTube, X and TikTok links that were never displayed. Existing links on other platforms are listed with "Not shown on your public profile."
- **Public profile:** video testimonials now show next to written ones, in the same "What patients remember" section, as a video player. The Reviews menu link appears when there is either kind.
- **Code:** `src/features/provider-app/content/` holds the validation, form fields, server and server functions, both pages and a shared data hook. Each save checks the item belongs to the signed-in provider.
- **Checked:** 332 tests pass (new tests for the validation, upload-URL reading and reordering); typecheck is clean in every file touched. **Not opened in a browser, and the video upload has not been tried against UploadThing.**
