# Payment Settings Specification

## Destination

Define a complete payment-settings specification for service providers, covering payment timing, provider connection, practitioner payouts, INR settlement, configurable refunds, and account-wide coupons before further implementation.

## Notes

- Domain: payment handling for provider bookings, sessions, refunds, payouts, and discounts.
- Canonical terms: `service provider`, `Client`, `Offering`, `Appointment`, `Payment`, `Refund`, `Payout`, and `Coupon`.
- Agreed direction: support explicit direct-payment and platform-held payout modes; weekly scheduled payouts are the default.
- One payment provider is active account-wide. Multi-currency is outside the first release; INR is the initial settlement currency.
- This map records decisions only. Implementation and tests are downstream unless a ticket explicitly says otherwise.

## Decisions so far

- [Define Payment Timing Scope](tickets/01-payment-timing-scope.md) — provider default is before-session, Offerings may override to after-session, and the effective rule is snapshotted on Appointment creation.
- [Define Payment Provider Connection Lifecycle](tickets/02-provider-connection-lifecycle.md) — only a verified account-wide provider can collect; disconnects disable new collection without invalidating history or existing Appointments.
- [Define Payout and Ledger Contract](tickets/03-payout-and-ledger-contract.md) — platform-held payments use immutable ledger entries; weekly payouts are the default, with monthly payouts supported.
- [Define Refund Policy and Execution](tickets/04-refund-policy-and-execution.md) — providers configure independent cancellation and no-show rules; the first release supports full refunds recorded in the immutable ledger.
- [Define Account-Wide Coupon Contract](tickets/05-account-wide-coupon-contract.md) — one non-stacking fixed or percentage coupon can apply account-wide, with expiry, usage limit, and active state.

## Not yet specified

Nothing. All human-answerable decisions are resolved.

## Out of scope

- Multi-currency charging or settlement in the first release.

## Status

Fully charted. The implementation handoff can now be planned from the six resolved decision tickets.
