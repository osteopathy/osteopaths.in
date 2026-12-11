---
type: grilling
blocked_by: [02]
---
# Domain model of the portfolio backlog
## Question
Define the records behind "a backlog history of projects, work experience, skills": Project, Work experience, Skill (and how they relate: skills used by a project, a role that produced a project). Decide dates and ordering, current vs past, visibility per item, whether history is edited in place or kept as dated entries, links/media, how this relates to the existing `Credential` and `Provider page content`, and whether the same aggregate could also hold q1b's certificates and the yoga teacher's teaching history. Use q1b's schemas (`projects`, `workExperience`, `certificates`, `TechIcon` slugs) as the starting examples. Write terms into `CONTEXT.md`.
## Done when
The records, their fields at the level of meaning (not columns), relationships and visibility rules are decided, and the reason an existing aggregate does not fit is stated for each new one.
## Answer
