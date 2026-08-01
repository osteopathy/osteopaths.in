# Provider App — Wayfinder Map

Label: wayfinder:map

## Destination

A working `/app` workspace used by osteopaths, with an end-to-end feature set, delivered feature-by-feature (profile section first, then offerings, then clients; remaining modules follow). Execution is carried in this map — a feature ticket is done when the feature works in the app.

## Notes

- **Execution override:** this map carries execution, not just decisions. Task tickets deliver working features.
- The plan at `docs/superpowers/plans/2026-07-23-provider-mobile-app.md` is reference material for the tickets it covers (foundation, profile, clients). Its empty-state constraint is superseded: unbuilt modules render honest empty states *only until their ticket lands*.
- Execute task tickets via `superpowers:test-driven-development` / `superpowers:subagent-driven-development`.

Standing constraints (every ticket inherits these):

1. Provider identity always derives from the authenticated session — browser requests never supply a provider ID.
2. Client "delete" means archive; prefer soft-delete/status transitions for provider data generally.
3. Exactly three configurable tabs + fixed Profile & Settings, persisted only in per-user `localStorage`; no preference table.
4. Unbuilt modules render honest empty states — no fake data or disabled fake CRUD.
5. Mobile-first: ≥44px interactive targets; content clears the fixed bottom app bar.
6. Repo Form pattern for all editors: `*.form.ts` + `createServerFn` + `useFormServerMutation`.

## Decisions so far

- Destination redrawn to carry execution: `/app` end-to-end, feature-by-feature (charting session, 2026-07-31).
- Empty-state constraint superseded — transitional only (charting session, 2026-07-31).
- Feature order locked: foundation → profile → offerings → clients → fog (charting session, 2026-07-31).
- Six standing constraints adopted as Notes (charting session, 2026-07-31).
- [Foundation — app shell, bottom bar, nav prefs, provider resolver](issues/01-foundation-shell-navigation.md) — delivered in commit `73bb194`: `/app` shell with auth gate, preference-driven bottom bar, empty-state routes for all modules, and `requireOsteopathyProvider`; feature tickets now replace empty-state route files.
- [Define offerings scope](issues/04-define-offerings-scope.md) — end-to-end offerings are provider-managed consultation types with name/description/duration/fixed price + currency and sort order, shown on the public profile, with no draft/published workflow in this iteration.

## Not yet specified

- **Availability** — weekly hours + exceptions; `weekly_hours.ts` and `date_wise_schedule.ts` schemas exist. Sharpens after offerings proves the pattern.
- **Testimonials** — `testimonial.ts` schema exists; collection flow vs. moderation flow undecided.
- **Events, Articles** — no schema yet; likely need domain modeling first.
- **Inbox, Notifications** — depend on messaging/delivery infrastructure that doesn't exist; furthest fog.
- Whether the three-tab `localStorage` rule survives once most modules are real.

## Out of scope

_(nothing yet)_
