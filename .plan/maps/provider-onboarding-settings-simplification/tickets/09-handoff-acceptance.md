---
type: grilling
blocked_by: [01, 02, 03, 04, 05, 06, 07, 08, 10]
claimed_by:
---
# Define Handoff Acceptance for the Implementation Map

## Question

Every decision on this map is wasted if the map that builds it can reinterpret it. This ticket defines what the implementation map receives, in what order it builds, and how anyone judges that it delivered.

By the time it is takeable, tickets 01 to 08 have fixed what applicants are asked, what the checklist holds, what the settings panel contains, how providers reach each feature, and how the two surfaces share their fields. Those answers now have to become work.

**To decide:**

- **The shape of the handoff.** The earlier `codebase-styleguide` and `canonical-codebase-patterns` maps both set a precedent: named artifacts, each with a runnable acceptance check, plus an explicit list of non-goals. The non-goals did as much work as the goals by stopping scope expansion. Name this handoff's artifacts and its non-goals.
- **Slicing and order.** The settings regrouping is mostly moving and renaming links and touches many files shallowly. The onboarding change touches the review flow, the draft storage, per-Service overrides and the application's data. They should not land as one change. Settings is independent of onboarding and can go first; the checklist depends on both. State the slices and their order, and which can be built in parallel.
- **Migration and existing data.** Providers already onboarded and applications already in review or approved must not be broken by a changed form. Decide what happens to a pending application submitted under the old six-step shape, to drafts saved in browsers under the old shape, and to existing providers' checklist state.
- **Acceptance checks.** For each slice, a check someone can run: for settings, that every one of the 16 entries plus the community chat group has exactly one reachable path and no unfinished entry is shown; for onboarding, that an application with only the decided minimum is accepted and one missing a required field is not; for the checklist, that each item links to the one editor for it.
- **The unfinished-items rule.** Hiding an entry until it works needs a condition that can flip. State where that condition is read from, so that turning Notifications on later is a one-line change and not a new redesign.
- **How this map ends up consistent with its neighbours.** The canonical-patterns map's route-ownership ticket covers the onboarding route's code shape. State whether the onboarding rebuild is the moment that ticket's decision is applied, so the two do not produce competing changes to one file.
- **Editors that do not exist yet.** Ticket 10 decides whether social links, testimonials and buffers get settings editors. Any it does become required artifacts of the implementation map, with their own acceptance checks, and must land before the checklist item that links to them.
- **Required by ticket 02's decision.** The implementation map must include: a new per-Service default-offering setting (name, duration, price) with a fallback of "<Service name> Consultation", 60 minutes, price 0; the review screen opening each credential's document; a one-file-per-credential uploader; and removing the detailed schedule from the first run. State what the Service setting contains, its limits, and where the admin edits it, since this map only decided that it exists. Currency stays INR unless the setting is widened.
- **Recorded rejections.** Anything decided as "no change", and anything pushed to Not yet specified, needs a home so the question is not reopened.

## Done when

The handoff names its artifacts, each with a runnable acceptance check, and an explicit non-goal list. The slices and their order are stated, with independent ones marked. The migration of old applications, drafts and existing providers is decided. The condition that reveals a hidden unfinished entry is located. The relationship to the canonical-patterns map's onboarding-route ticket is stated, so neither map's reader is misled.

## Ruled out

Superseded on 2026-10-03. The direction moved from shortening the application form to replacing it with sign-up, and from per-Service hours, places and offerings to ones shared by the person. This question is answered, or no longer asked, by [Person and Service Profiles](../../person-and-service-profiles/map.md). Do not work it.
