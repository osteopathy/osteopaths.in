---
type: grilling
blocked_by: [01, 02, 03, 04]
claimed_by:
---
# Set the Provider-App Navigation Transition Contract

## Question

What should users see and what work may occur during transitions among provider-app screens, including intent preloads, direct entry, back/forward navigation, pending UI, scroll restoration, and preserved destination content?

## Done when

The specification defines transition behavior, pending UI boundaries, preload rules, cancellation behavior, and preservation of usable data across navigation.

## Answer

Adopt a shell-preserving, query-owned navigation contract:

- Keep `ProviderAppShell` mounted across provider-app route changes. Replace only the outlet content; navigation must not remount the authenticated shell, bottom navigation, or shared layout chrome.
- Keep TanStack Router `defaultPreload: "intent"` for authenticated in-app destinations only. Do not add eager/global preload or preload public/direct-entry routes. React Query remains the source of truth for freshness when a canonical key is explicitly warmed.
- Use route-level pending UI only for auth/route readiness. Feature data remains in React Query and renders local placeholders or cached content inside the destination container.
- Preserve the last usable content during query refresh and transition work. Show a non-blocking updating state rather than replacing the full screen with a loader.
- Treat navigation cancellation, auth redirects, and stale late responses as cancellation outcomes, not terminal errors. Keep the current committed screen until the next route is ready or the redirect is intentional.
- Every transition must resolve to one of three visible outcomes: destination content, an actionable retryable error while preserving prior data where possible, or an explicit cancellation/redirect. No unresolved or indefinite loading state is allowed.
- Keep provider navigation as client-side Router links or `navigate` calls. Preserve bookmarkable nested URLs, browser back/forward behavior, and the existing scroll-restoration contract. Avoid hard-coded location reloads.
- Use route-level error boundaries/pending components where needed to make auth, loader, and query failures explicit, while keeping retry actions scoped to the failed destination or data source.
