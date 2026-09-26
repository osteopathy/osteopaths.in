---
type: grilling
blocked_by: [01, 02]
claimed_by:
---
# Canonicalize Presentation: Brand Tokens, Page Chrome, and Loading States

## Question

This is the widest ticket on the map, holding three findings that may or may not be one decision. **If the session concludes they are separate decisions, split this ticket and graduate the remainder rather than forcing a single answer.**

**1. The repo has two unconnected styling worlds.** `src/styles.css` defines a full shadcn oklch token set (`--background`, `--primary`, `--muted`, and so on) and the provider-app shell and `components/ui` follow it consistently. Every public-facing page bypasses it entirely: **660** brand hex literals across **11** files, with **zero** `--brand` tokens defined anywhere (verified 2026-09-26). The heaviest offenders are `osteopathy/public-profile-page.tsx`, `$service/about.tsx`, `platform/provider-value/index.tsx`, `osteopathy/landing-page.tsx` and `services/hub-page.tsx`. Drift has already begun: the kaal-gyan pages invented an unrelated purple-and-gold palette rather than reusing the green one, and `styles.css` itself re-hardcodes four brand hexes for `.article-body` instead of referencing a token.

Under this map's two levers the answer cannot be "design a token system from scratch". But there *is* an existing variant to canonicalize — the shadcn token layer the app shell already uses. So the real question is whether the brand palette joins that system as additional tokens, or whether the public site is legitimately a separate visual world with its own canonical home. Note this is precisely what `codebase-styleguide` excluded as "not pieces with callers", so ticket 01's amendment must already cover it before this ticket can answer.

**2. No shared public page chrome.** Each public page hand-rolls its own `<header>`/`<footer>` with its own hex classes — `public-profile-page.tsx:126` and `$service/about.tsx:160` have near-identical header markup, independently written; `kaal-gyan-about-page.tsx:62` repeats the shape in a third palette; `platform/about` and `platform/provider-value` have no chrome at all. Correcting a survey error: `src/components/Header.tsx` and `Footer.tsx` are **not** unused — `src/routes/__root.tsx` imports both. So the finding is that public pages build their own chrome *on top of* a root layout that already provides some, which is a layering question, not an orphaned-component question. Establish what the root layout actually renders before deciding.

**3. No shared loading or filtered-empty state.** **52** files carry a hand-rolled inline `Loading` literal (verified). `ModuleEmptyState` exists and is documented but has only 2 real callers, and its own entry explicitly says it is *not* for "a list that is empty only because of an active filter" — which is the commonest case, repeated 20+ times as bespoke strings, including two slices that duplicate "No messages yet. Start the conversation." verbatim. Separately, `RoutePendingBoundary`/`RouteErrorBoundary` exist in `src/components/route-boundaries.tsx` but only **2** of **19** routes with a `loader:` use them. Both shared pieces exist and are unadopted, so this is a documented-but-bypassed case twice over: decide whether adoption is mandated, and by what mechanism.

## Done when

The brand palette's relationship to the existing token system is decided, with a canonical home and a stated verdict on whether the public site is one visual world or two. The public chrome question is answered against what `__root.tsx` actually renders. The loading and filtered-empty cases each have a canonical piece named — promoted from an existing variant, not invented — and a stated mechanism for adoption, including whether route boundaries become mandatory. If these proved to be separate decisions, the ticket is split and the remainder graduated as new tickets.
