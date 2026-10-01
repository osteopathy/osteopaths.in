---
type: research
blocked_by: []
undermined_by: []
assets: [razorpay-location-account-splits.md]
---

# Research Razorpay Route support for a Location account and Member splits

## Question

Which facts about Razorpay decide whether "every booking at a Shared location pays the Location account, and the platform pays out configurable Member splits" is achievable, and how? Establish from Razorpay's own documentation and from this repo's existing Route v1 code (`src/features/provider-app/payments/`, the Razorpay Route v1 map's tickets and migrations `0010`/`0011`/`0012`):

- Can a linked account represent a business rather than an individual, so that a Location account (paid for a Shared location that no single provider owns) can exist, and what KYC and onboarding does that require?
- Can one payment be split across several transfers (Location account plus member linked accounts), or must funds land in one account first and be paid out onward?
- Settlement timing, holds, and reversals; how a full refund (the only kind Route v1 supports) interacts with transfers already made to members.
- Fees and who bears them, and any limits on the number of linked accounts or transfers.
- Regulatory notes that constrain a platform holding and redistributing funds (marketplace rules, GST on the Shared location versus the member).
- What today's code assumes that would have to change: one provider account per payment, "full Offering price transfer to the provider", no platform commission.

Report facts with sources and the version or date read; flag anything you could not confirm.

## Done when

A findings document exists that lets the money-model ticket choose between "Location account with on-platform member payouts" and simpler shapes, with every claim traceable to a source, and open questions listed.

## Answer

Findings are in [razorpay-location-account-splits.md](../assets/razorpay-location-account-splits.md), read from Razorpay's official docs, RBI's 2025 Payment Aggregator Directions, the CBIC rate notification, and this repo's code, on 2026-09-19. Facts only; no money model is recommended. The ones that decide ticket 05:

- **A linked account can represent a business.** Organization business types are accepted, so a Location account is possible as long as some legal entity stands behind it. It needs business PAN, GST and a bank account, and members as individuals need their own PAN and bank account.
- **One payment can carry several transfers**, to the Shared location and to members, as long as the sum stays within the captured amount. Transfers can also be created *after* capture and before a refund, so an attribution decided after auto-assignment or reassignment is workable. The unallocated remainder stays with the platform, not with the Shared location.
- **There is no documented way to pay members out of a linked account's balance.** The only documented pull-back is a reversal to the platform. So "funds land in the Location account, then the platform pays members" is not a supported Route flow; the alternatives are transfers directly to each recipient, Direct Transfer (Razorpay must enable it), or RazorpayX (a separate legal entity).
- **Refunds are debited from the platform balance.** A full refund can reverse every transfer, and a reversal fails if a linked account lacks the balance, including after a member has been paid out. Who bears a failed recovery is not documented.
- **Fees fall on the platform, per transfer:** 0.25% plus GST per transfer on top of the gateway fee, and the fee on a captured payment is not returned on refund. More member transfers means more fees.
- **A gate on the platform and on every linked account:** since 1 Jan 2026 Route needs the platform to show domestic turnover above INR 40 lakh, and each linked account must directly interface with the customer, the same test that appears in the RBI directions. Whether an organization whose members deliver the service passes that review is unconfirmed.
- **Today's code is single-payee end to end** (payment, connection, transfer, ledger and receipt all key on one provider), stores no Razorpay transfer id, and has no refund or reversal code yet.

Still unconfirmed, and listed in the file: the payer-payee review outcome for a Location account whose members deliver the service, any cap on transfers per payment, what happens when a reversal lacks balance, whether the platform paying members from its own account counts as payment aggregation, GST treatment, and whether the platform meets the turnover threshold today.
