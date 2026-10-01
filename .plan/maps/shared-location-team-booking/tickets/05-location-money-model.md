---
type: grilling
blocked_by: [01, 04]
undermined_by: []
assets: []
---

# Define the Shared location money model: Location account and Member splits

## Question

The intent is settled: every booking at a Shared location pays its Location account, bookings at a provider's personal locations still pay that provider, and the platform tracks and pays out configurable Member splits. The research ([findings](../assets/razorpay-location-account-splits.md)) shows Razorpay has no documented way to pay members out of a Shared location linked account's balance, so the *mechanism* is open even though the intent is not: pick how the money actually reaches the Shared location and each member (direct transfers to each recipient at or after capture, another Razorpay product, or platform-held funds), and say plainly where that departs from "the Shared location receives it all". Decide the model:

- Split configuration: percentage or fixed amount, set per member or per Offering, who can change it and when, and whether a change applies only to future Appointments.
- Attribution: a split follows the member who *delivered* the Appointment, including after reassignment. What is the ledger record, and how does it relate to the existing immutable payment ledger and settlement records?
- Payout mechanics and schedule, and how they relate to the payout modes and weekly default in the payment-settings specification.
- Payment timing on a Team booking now that a Location account is the payee: does reassignment ever involve money, and does "pay before session" from Route v1 still hold?
- Refunds and disputes with splits: who bears a refunded amount already paid out to a member.
- Who is the payee for a Shared location: which business stands behind its Location account (one admin's own business, a partnership), what KYC and registration that needs, and what the location can do before its account is connected (the existing WhatsApp fallback).
- Where the three "Not yet specified" money items (reporting, tax and invoicing) land, and which parts of the existing Route v1 assumptions (single provider account, no commission) this model replaces.

## Done when

The Shared location money model is written as rules and ledger records precise enough to build, with the changes to the existing Route v1 payment flow listed explicitly, and the reporting and tax patches either specified or re-fogged with a reason.
