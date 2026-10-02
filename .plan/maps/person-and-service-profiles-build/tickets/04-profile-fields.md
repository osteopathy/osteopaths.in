---
type: task
blocked_by: [02]
claimed_by:
---
# Studying, practicing and specialization

## Question

Common name and photo; bio per Service, prefilled from the first; studying and practicing questions replacing status, role, practice model and patient groups (map existing values); specialization picker (several plus a free other). **The settings editors for social links, testimonials and video testimonials were split into their own ticket, Content editors.**

## Done when

Acceptance check 3: every old field has one place to edit. Existing values map cleanly. Committed with tests; the styleguide is followed.

## Answer

Built on 2026-10-03. The name and photo were already common to the person's profile form; the content editors moved to their own ticket.

- **"Are you studying?" and "Are you practicing?"** replace the old career status, professional role, practice model and patients-served questions in the public details form. Studying shows the stage of training (the fixed list); practicing shows "Where do you practice?", filled from that Service's own practice setting list (ticket Admin-edited lists). Answering no clears the follow-up.
- **Existing profiles map cleanly with no data move:** the old career status is read as the answers until the provider saves (`resolveStudyingAndPracticing`). The old columns stay in place for now; nothing new writes them.
- **Specialization:** several can be chosen from the Service's own list, plus a free "Other specialization" text. Choices are checked against the Service's list before saving.
- **Migration `0015_studying_and_practicing.sql`** adds `is_studying` and `is_practicing`. **Generated, not applied to any database.** The practice setting column keeps the Service's list key and no longer has a fixed list of values in the type.
- **Not done:** showing the chosen specializations on the public profile. The listing and directory do not read them yet.
- **Checked:** 324 tests pass, with new tests for the mapping and the follow-up clearing. The screen has not been opened in a browser.
