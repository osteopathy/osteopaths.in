---
type: grilling
blocked_by: [01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11]
claimed_by:
---
# Define Handoff Acceptance for the Implementation Map

## Question

Every decision on this map is worthless if the implementation map that executes it can reinterpret it. This ticket defines what that map receives and how anyone judges whether it delivered.

By the time this is takeable, tickets 03 through 11 have each produced a canonical variant with a documented home, or a mechanical check, or an explicit statement that neither lever applies. Those answers now have to be sequenced into work.

**What to decide:**

- **The shape of the handoff.** `codebase-styleguide` ticket 10 set a precedent worth following: one PR delivering named artifacts, each with a runnable acceptance check, plus explicit non-goals — eleven of them, in that case. Non-goals did as much work as the goals there, because they stopped the implementing session expanding scope. What are this handoff's non-goals?
- **Sequencing and independence.** Some decisions are mechanical and safe (deduplicating `serviceSlugSchema`); one may touch 24 files (the database-import rule); one may touch 660 hex literals across 11 files (brand tokens). These cannot be one PR. What is the slicing rule, and what is the order? The route-auth and guard-family work plausibly gates others, since a rename ripples through ~70 call sites.
- **How a check ships.** Every mechanical check decided on this map must run under `npm test`, since the repo has no CI and `codebase-styleguide` ticket 09 already settled that. If a check ships before its conversion lands, it fails the suite — so ticket 02's grandfathering verdict becomes a delivery constraint here, not just a design one.
- **What "done" means for a documentation answer.** A canonical variant with a documented home is only real once the document says so. State whether the documentation edit ships in the same PR as its conversion, following the styleguide's own freshness rule, or separately.
- **What happens to answers that resolved to "no change warranted".** Ticket 08 may legitimately conclude the plain-`Error` convention is adequate. Those answers still carry value as recorded rejections, and the handoff should say where they live so the question is not reopened in six months.

**A caution to resolve explicitly.** This map amends the `codebase-styleguide` inclusion bar (ticket 01) and supersedes three `codebase-health-check` workstreams. The handoff must state how those two maps end up consistent with this one, or a future reader will follow stale guidance from a map that still looks authoritative.

## Done when

The handoff names its artifacts, each with a runnable acceptance check and an explicit non-goal list. A slicing rule and an execution order are stated, accounting for the largest-blast-radius conversions. The interaction between shipping a check and landing its conversion is resolved. Documentation-versus-conversion PR sequencing is decided. Recorded rejections have a home. The reconciliation of this map with `codebase-styleguide` and `codebase-health-check` is stated concretely enough that someone reading only those maps is not misled.
