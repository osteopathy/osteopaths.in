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
- **No new columns (the user asked for none).** The two answers are stored in the existing career status: studying only is `student`, practicing in a solo setting is `solo_practice`, practicing in any other setting is `clinic_or_group`, both is `studying_and_practicing`, neither is empty. Existing profiles therefore read back exactly as they were saved; nothing is migrated.
- **Specialization:** several can be chosen from the Service's own list, plus a free "Other specialization" text. Choices are checked against the Service's list before saving.
- **No migration for this ticket.** The practice setting column keeps the Service's list key; only its type changed.
- **Not done:** showing the chosen specializations on the public profile. The listing and directory do not read them yet.
- **Checked:** 334 tests pass, with new tests for the mapping (answers stored and read back unchanged) and the follow-up clearing. The screen has not been opened in a browser.
