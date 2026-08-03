---
type: grilling
blocked_by: [01, 02]
---
# Decide Where the Styleguide Lives and What Form It Takes

## Question

Where does the styleguide live and in what format — a single markdown file, a directory of per-piece pages, colocated docs next to each module, or a rendered gallery route — given this repo already colocates `PATTERN.md` with the Form module?

## Done when

The specification fixes the path(s), the file granularity, the entry point a reader lands on, and how it is discovered from `AGENTS.md`/`README.md`; and it states explicitly whether colocated per-module docs are indexed or absorbed.

## Answer

Single markdown file at `docs/styleguide.md`. Clean, clear, concise entries — each piece gets a sweet spot of explanation (short narrative + minimal code example) without sprawl. Discovered via link in `README.md` and registered in `AGENTS.md`. No separate per-module files; existing `PATTERN.md` stays where it is as a deep reference, while the styleguide surfaces the canonical quick-start for each piece.
