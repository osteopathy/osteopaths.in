---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Fix the Route Ownership Boundary

## Question

`docs/agents/frontend-development.md` states that a route file registers URLs and "should not contain a feature's Form fields, presentation, query orchestration, server functions, or persistence". Roughly 25 of the ~35 `$service/*` route files honour it in six to fifteen lines. A handful do not, at scale:

| Route | Lines | What it owns |
|---|---|---|
| `$service/onboarding.tsx` | **536** | the whole wizard: Stepper markup, `useFormServerMutation`, prefill `useQuery`, draft persistence, sign-up-then-submit orchestration |
| `$service/about.tsx` | **397** | loader plus a 200+ line hand-built landing page with carousel state |
| `sign-in.tsx` | **279** | a `defineForm` field record, a services `useQuery`, OTP widget orchestration, full tab presentation |
| `$service/onboarding-status.tsx` | 112 | `useQuery` and every conditional presentation branch |
| `$service/dashboard.tsx` | 42 | the whole tile grid |
| `$service.tsx` | 241 | justifiably router-heavy for SEO and JSON-LD, but also an inline presentational component |

An agent told to "add a route" has a real chance of opening a 500-line offender and concluding that is the pattern.

**Read the case study in the map's Notes before deciding.** `$service/onboarding.tsx` grew 342 → 536 lines, and the history complicates the obvious verdict: recent work *did* extract its pure helpers into feature modules, which is exactly what the rule asks, and the file still doubled its in-component state from 8 to 17 hook calls. So "move it to a feature slice" is not sufficient on its own — the logic left the top of the file while more state piled into the middle. Establish what the rule should say about that, because a 536-line *feature component* satisfies the letter of the ownership rule and none of its intent.

**The decisions:**

- Is the boundary a hard rule with a measurable threshold, or a judgement call? Ticket 02's prototype should have established whether a line-count or hook-count budget is expressible as a check; if it is, a threshold makes this enforceable, and if not, this gap can only be closed by canonicalizing and documenting.
- What legitimately belongs in a route? `$service.tsx` suggests SEO `head`, JSON-LD builders and loaders do. Name the permitted set, since the current rule lists only what is forbidden.
- What is the fate of the six offenders? This map may not refactor them, so the answer is a conversion policy plus ticket 02's grandfathering verdict, handed to the implementation map.
- Does the rule's home change? It currently lives in `frontend-development.md`; ticket 01 may have reassigned where rules of this kind belong.

## Done when

The boundary is stated as a rule that classifies all six offenders and the ~25 compliant files without further judgement, with a permitted-in-a-route set named rather than only a forbidden set. The rule addresses in-component state density, not just file location, so that moving a 536-line component into a feature slice unchanged does not count as compliance. Enforceability is settled per ticket 02, and each offender has a conversion disposition for the implementation map.
