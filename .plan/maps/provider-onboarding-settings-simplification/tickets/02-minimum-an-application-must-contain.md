---
type: grilling
blocked_by: [01]
claimed_by:
---
# Decide the Minimum an Application Must Contain

## Question

The settled direction is "ask only what review needs". That sentence hides two different minimums, and under one of the two review modes they collide.

**What a reviewer needs** to decide whether to approve: who this person is, that they practise, and enough credibility to trust them. This is the minimum under `manual` review.

**What a live profile needs** to appear in the directory and take a booking: a name, a location the directory can filter by, at least one Offering, a Practice location, a Schedule window. This is the minimum under `auto_approve`, because there the provider row and its public profile are created the moment the application is submitted, with no human in between.

These can be the same set, or the live-profile set can be larger. If it is larger, a Service in `auto_approve` mode would either force the long form back on every applicant, or publish a thin profile that cannot take a booking, or need a separate "publish when ready" step between approval and going live. That third option is a new concept and a real trade-off, so it is the heart of this ticket, not a footnote.

Decide, using the field-by-consumer table from ticket 01:

- **The minimum for review**, field by field, with the reason each field is in it.
- **Whether a profile can exist and be reviewed without being live.** If yes, what gates "live", and does an approved-but-incomplete provider appear in the directory, appear greyed, or stay hidden until the checklist (ticket 07) is done? If no, the live-profile minimum becomes the floor for every applicant and the "short first run" shrinks accordingly.
- **How per-Service overrides interact.** A Service can hide a field today. Can a Service *add* a required field to the minimum, or only remove optional ones? Does the minimum differ by Service at all?
- **What happens to data a Service's reviewers currently rely on** that would move out of the first run — credentials, testimonials, video testimonials. If reviewers use them to judge trust, dropping them from the application changes review quality, and that is a cost to state, not hide.
- **The identity fields already collected elsewhere.** Email must match the signed-in account and phone is verified in step one; these are not "asked" in the usual sense. Confirm they stay as they are.

## Done when

The minimum for review is a stated list of fields. The relationship between review and going live is decided: a single gate, or two, with the second one's condition and what the directory shows in between. The `auto_approve` collision is resolved explicitly. The rule for how a Service's overrides adjust the minimum is stated. Any review-quality cost of removing credentials or testimonials from the first run is named and accepted or rejected.
