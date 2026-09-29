---
type: task
blocked_by: [02]
claimed_by:
---
# Provision Mapbox access

## Question

Ticket 02 picked Mapbox (permanent geocoding mode) as the provider. Nothing
here to decide — this is the manual setup a human must do before the
prototype and API-design tickets can call the real API. Checklist:

1. **Create a Mapbox account** (mapbox.com) under this project's billing
   entity, if one doesn't already exist for this platform.
2. **Generate an access token scoped to the Geocoding API only.** Since
   ticket 02 also decided lookups move server-side, this should be a
   secret/server-side token, never the kind exposed to the browser.
3. **For prototyping (ticket 03) and API-surface design (ticket 04)**: the
   default free-tier "Temporary" geocoding mode is enough — no payment
   method required yet, since throwaway prototype/dev calls don't need to
   persist results.
4. **Before any real implementation** builds on this map's spec: add a
   payment method and get budget approval for **Permanent geocoding mode**
   pricing (research found ~$5.00 per 1,000 requests — a 6–10x premium over
   Temporary mode — via
   [Understand Temporary vs Permanent Geocoding](https://docs.mapbox.com/help/dive-deeper/understand-temporary-vs-permanent-geocoding/)),
   since every request whose result gets stored must send `permanent=true`.
5. **Re-verify current pricing and rate limits directly on mapbox.com**
   before committing budget — the research asset
   (`../assets/provider-comparison.md`) flags the Temporary-tier breakpoints
   as secondary-sourced and worth reconfirming.
6. **Store the token(s) in a secrets manager / env var**, never in code or
   the browser bundle.

## Done when

A Mapbox account exists with at least one working access token (free/
Temporary tier is sufficient to unblock tickets 03 and 04); Permanent-mode
billing approval can follow later, before real implementation, but doesn't
need to block this map's remaining tickets. Record where the token(s) live
(which secrets manager/project, not the token value itself) in the Answer.

## Answer
