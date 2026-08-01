# Foundation — app shell, bottom bar, nav prefs, provider resolver

Type: task
Status: resolved

## Question

Deliver the `/app` foundation everything else depends on: the authenticated app shell, the four-slot bottom app bar, per-user `localStorage` tab preferences, and the `requireOsteopathyProvider` session resolver.

Reference: plan Tasks 1 and 4, plus the `requireOsteopathyProvider` portion of Task 3, in `docs/superpowers/plans/2026-07-23-provider-mobile-app.md`.

Done when a signed-in osteopath sees the `/app` shell with a working, preference-driven bottom bar (unbuilt destinations show honest empty states), and server modules can resolve the provider from the session.

## Answer

Delivered in commit `73bb194`:

- `src/features/provider-app/` — `types.ts` (module union, three-tab preference type), `navigation.ts` (defaults, `normalizeProviderAppTabs`, per-user `localStorage` read/write; tested in `navigation.test.ts`), `provider-access.server.ts` (`requireOsteopathyProvider(headers)` resolving user → osteopathy service → owned provider from the session only).
- `src/components/provider-app/` — `provider-app-shell.tsx` (auth-gated shell: pending spinner, sign-in CTA, header + outlet with `pb-28` clearance), `bottom-app-bar.tsx` (fixed bar, three preference tabs + permanent Profile & Settings, ≥44px targets, safe-area inset; exports `PROVIDER_APP_MODULE_META`), `module-empty-state.tsx`.
- `src/routes/app.tsx` + `src/routes/app/*` — parent layout, overview grid, and honest empty-state routes for all nine modules plus settings.
- `src/routes/__root.tsx` suppresses the public Header/Footer on `/app` paths.

Facts later tickets depend on: routes exist for every module, so feature tickets replace an empty-state file rather than creating a route; module labels/icons/paths live in `PROVIDER_APP_MODULE_META`; per user direction this session, **TDD was waived mid-ticket** — navigation has tests, the components and resolver do not.

Note: full-suite tests (8) and `npm run build` pass.
