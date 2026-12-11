---
type: research
blocked_by: []
---
# What do Events already support for multi-day workshops, and where do they fall short for yoga?
## Question
Read `CONTEXT.md`, the `events-module` and `events-impl` maps, `src/db/schema/event/` and `src/features/provider-app/events/`. A yoga teacher wants to run a 3-4 day workshop where each day is either full-day or a few hours. Report precisely what an Event supports today: sessions per Event and how each is dated/timed, per-session attendance, required vs optional sessions, capacity, price, hybrid attendance, certificate on completion, unlisted events, recurring or repeated cohorts of the same workshop. List concrete gaps for the yoga case (for example half-day sessions, daily time windows, residential or venue details, repeat runs).
## Done when
A findings file lists, per capability, supported / partly / missing with file references, and ends with a short list of gaps.
## Answer
Findings: [events-fit-for-yoga-workshops](../../../research/events-fit-for-yoga-workshops.md).

Built code is thin (single date-range Event form, osteopathy-guarded, no session UI, nothing writes registrations); the real design is in `events-module/spec.md`, which rebuilds the tables. Judged against that spec:

- **Supported:** multiple dated sessions per Event with times in one IANA zone, required vs optional vs cancelled sessions, per-session attendance with completion = present at all required sessions, capacity and waitlist, hybrid attendance mode, certificate on completion, unlisted events.
- **Partly:** price (one flat per-person price, direct payment only, no early bird or per-day pricing); venue (plain address, no residential or logistics fields); registrant intake (no yoga or health fields); service coupling (provider guard is `requireOsteopathyProvider`).
- **Missing:** repeat runs of a workshop (recurrence out of scope; Event duplication not yet designed); a daily time-window or day-type helper (each session entered by hand); certificate fields for hours or teacher lineage; deposits or instalments; per-session capacity.
- Everything above depends on the unbuilt `events-impl` map.
