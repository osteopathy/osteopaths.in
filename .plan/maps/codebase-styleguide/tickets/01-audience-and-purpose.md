---
type: grilling
blocked_by: []
claimed_by: "2026-08-03-codebase-styleguide-01"
---
# Name the Styleguide's Audience and Job

## Question

Who reads this styleguide, and what job does it do for them that `docs/agents/frontend-development.md` and `src/components/form/PATTERN.md` do not already do?

## Done when

The specification names the primary reader (agent sessions, human contributors, or both), states the one question a reader arrives with, and states the failure mode the styleguide exists to prevent (for example re-implementing an existing seam, or putting feature code in `components/`).

## Answer

Agent sessions and human contributors. The styleguide streamlines development by preventing multiple coding patterns in the codebase — one canonical way to use Form, DataTable, server-function seams, and uploads, so contributors land on the right pattern without hunting through features.
