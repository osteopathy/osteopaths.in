# Razorpay Route: Location account and Member splits (research findings)

Ticket: `shared-location-team-booking/tickets/04-razorpay-location-account-and-splits.md` (research).
Read on **2026-09-19**. Facts only; no money model is recommended here (ticket 05 decides that).

## How this was sourced

- Razorpay: every claim below was read from Razorpay's official documentation at `razorpay.com/docs`. Razorpay publishes each docs page as raw Markdown under `https://razorpay.com/docs/build/llm-docs/<same path>.md` (index: `https://razorpay.com/docs/llms.txt`). I fetched those `.md` renderings directly (not a summariser) and the HTML page for the Route integration guide and overview. The docs carry **no version number and mostly no "last updated" date**; the only dated content is the RBI compliance notice (September 2025, deadline 31 Dec 2025). "Read 2026-09-19" is therefore the version identifier for every Razorpay claim.
- RBI: `https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12896`, "Reserve Bank of India (Regulation of Payment Aggregators) Directions, 2025" (issued 15 Sep 2025), read 2026-09-19.
- CBIC: `https://cbic-gst.gov.in/hindi/pdf/central-tax-rate/Notification12-CGST.pdf`, Notification 12/2017-Central Tax (Rate), read 2026-09-19 (consolidated PDF; text extracted from the PDF, amendment date of the copy not confirmed).
- Repo: the working tree at branch `research/razorpay-location-account-splits` (based on `claude/service-admin-workflow` at 95b5f34).
- Note: the `shared-location-team-booking` map and its tickets are not in this branch's tree. I read them from the sibling worktree `.claude/worktrees/multi-service-ticket-06-acceptance/.plan/maps/shared-location-team-booking/`. Ticket 05 (`05-location-money-model.md`) was also read there.
- Tags: **[Razorpay]** official docs, **[RBI]**, **[CBIC]**, **[Repo]**.

Doc URLs (human page = same path without `build/llm-docs/` and without `.md`), abbreviated below as R-*:

| Key | URL (Markdown rendering) |
|---|---|
| R-overview | `https://razorpay.com/docs/payments/route/` |
| R-guide | `https://razorpay.com/docs/payments/route/integration-guide/` |
| R-linked | `https://razorpay.com/docs/build/llm-docs/payments/route/linked-account.md` |
| R-transfers | `https://razorpay.com/docs/build/llm-docs/payments/route/transfer-funds-to-linked-accounts.md` |
| R-settle | `https://razorpay.com/docs/build/llm-docs/payments/route/schedule-settlement.md` |
| R-reversal | `https://razorpay.com/docs/build/llm-docs/payments/route/reversal.md` |
| R-refund | `https://razorpay.com/docs/build/llm-docs/payments/route/refund.md` |
| R-pricing | `https://razorpay.com/docs/build/llm-docs/payments/route/pricing.md` |
| R-fees | `https://razorpay.com/docs/build/llm-docs/payments/route/transfer-fees-example.md` |
| R-faq | `https://razorpay.com/docs/build/llm-docs/payments/route/faqs.md` |
| R-webhooks | `https://razorpay.com/docs/build/llm-docs/webhooks/route.md` |
| A-orders | `https://razorpay.com/docs/build/llm-docs/api/payments/route/create-transfers-orders.md` |
| A-paytransfer | `https://razorpay.com/docs/build/llm-docs/api/payments/route/create-transfers-payments.md` |
| A-direct | `https://razorpay.com/docs/build/llm-docs/api/payments/route/direct-transfers.md` |
| A-reverse | `https://razorpay.com/docs/build/llm-docs/api/payments/route/reverse-a-transfer.md` |
| A-refund | `https://razorpay.com/docs/build/llm-docs/api/payments/route/refund-payments-and-reverse-transfer.md` |
| A-hold | `https://razorpay.com/docs/build/llm-docs/api/payments/route/modify-settlement-hold.md` |
| A-la | `https://razorpay.com/docs/build/llm-docs/api/payments/route/create-linked-account.md` (+ `update-linked-accounts`, `linked-account-entity`) |
| A-stake / A-product | `.../api/payments/route/create-stakeholder.md`, `request-product-config.md`, `update-product-config.md`, `product-configuration-entity.md` |
| R-settlements | `https://razorpay.com/docs/build/llm-docs/payments/settlements.md` |
| R-refundfaq | `https://razorpay.com/docs/build/llm-docs/payments/refunds/faqs.md` |

## 1. Decision-relevant findings (summary)

1. **A linked account can be an organization.** `business_type` accepts `llp, ngo, other, individual, partnership, proprietorship, public_limited, private_limited, trust, society, not_yet_registered, educational_institutes`; healthcare categories including `clinic` and `osteopaths` exist. Organization types require Business PAN + GST + bank account; only individual-like types require an owner PAN. [R-guide, A-la]
2. **One payment can be split into several transfers to several linked accounts, in one API call.** `POST /v1/orders` takes a `transfers` array; more than one transfer per payment is allowed as long as the sum does not exceed the captured amount. Whatever is not transferred stays in the platform's own Razorpay balance. INR only, `partial_payment` must be false. [A-orders, R-guide, R-fees]
3. **Razorpay documents no primitive for "funds land in the Shared location linked account, then the platform pays members from it".** The only documented way to pull money back out of a linked account is a *reversal* to the platform's balance. Members can be paid by (a) more transfers on the same payment, (b) a Direct Transfer from platform balance (on-demand feature, must be requested), or (c) a separate product, RazorpayX (separate legal entity, separate onboarding). [A-reverse, A-direct, R-faq]
4. **Splits can be decided after capture.** Transfers via Payments can be created any time after the payment is captured and before a refund is initiated; Razorpay names "split decided after the transaction" as its use case. Per-transfer settlement can be held (`on_hold`, `on_hold_until`) and released by `PATCH /v1/transfers/:id`. The only documented edit to an existing transfer is the hold; changing amount or recipient means reverse plus new transfer. [A-paytransfer, R-faq, A-hold]
5. **Refunds come out of the platform balance, not the linked accounts.** Transfers must be reversed to recover the money; `reverse_all: true` on the refund call reverses every transfer automatically for a full refund. Reversal needs enough balance in each linked account (already-settled and already-paid-out money can make it fail). Razorpay does not document who bears a failed recovery. [R-refund, R-reversal, A-refund, A-reverse]
6. **Fees fall on the platform account, per transfer.** Gateway fee on the full amount, plus 0.25% per transfer (+18% GST on both), debited from the platform balance on top of the transferred amount. Every extra member transfer adds a fee; the fee on a captured payment is not returned on refund. [R-pricing, R-fees, R-refundfaq]
7. **Regulatory gate on the platform, not the Shared location.** Since 1 Jan 2026 Route is only available to a Razorpay merchant with > INR 40 lakh domestic (GST-3B) or > INR 5 lakh export turnover, and every linked account must be a third party that "directly interfaces with your customers to provide goods or services". RBI's 2025 PA Directions contain the same test for paying third parties on a merchant's direction. [R-overview, R-faq, RBI 16 Table 1 debit iv]
8. **Today's code is single-payee end to end** (one provider per Payment, one Route connection per provider, one full-price transfer, no recipient on ledger or transfer rows). Section 8 lists every broken assumption. Two existing gaps matter for splits: the transfer row's Razorpay id is never stored, and no refund or reversal is initiated by the code yet.

## 2. Linked account as an organization; KYC and onboarding

Facts
- Route requires each payee to be a Linked Account; a platform can create them from the Dashboard or via API. Onboarding by API is a four-step sequence: create linked account (`POST /v2/accounts`), create stakeholder, request the `route` product configuration, then update product configuration with bank details; activation follows if review passes. [R-guide]
- `business_type` (mandatory, cannot be changed after creation; `email` also fixed): `llp`, `ngo`, `other`, `individual`, `partnership`, `proprietorship`, `public_limited`, `private_limited`, `trust`, `society`, `not_yet_registered`, `educational_institutes`. [R-guide appendix, A-la "You can update all other fields except `business_type` and `email`"]
- Business category `healthcare` has sub-categories including `clinic`, `hospital`, `osteopaths`, `healthcare_marketplace`, `health_practitioners_medical_services`, `doctors`. [R-guide appendix]
- Create-account fields: `email`, `phone`, `legal_business_name` (4-200 chars), `business_type`, `profile.category`, `profile.subcategory`, `profile.addresses.registered` (mandatory); `legal_info` (PAN, GST) "depending on the business requirements". Account `status` is `created` or `suspended`. [A-la]
- KYC matrix from the guide (stakeholder owner/signatory PAN; business PAN; bank account; GST):
  - Not yet registered, individual: owner PAN Yes; business PAN N/A; bank Yes; GST N/A.
  - Proprietorship: owner PAN Conditional; business PAN Optional; bank Yes; GST Optional.
  - Public limited, private limited, LLP, partnership, trust, NGO, society, educational institutes: owner PAN No; **business PAN Yes; bank account Yes; GST Yes**.
  [R-guide appendix "KYC Requirements"]
- Stakeholder API: PAN validated with "the 4th digit should be `P`" (individual PAN). [A-stake]
- Product configuration `activation_status`: `requested`, `needs_clarification`, `under_review`, `activated`, `suspended`. `needs_clarification` returns a `requirements[]` list (`field_reference`, `resolution_url`, `reason_code`: `field_missing` / `needs_clarification` / `document_missing`). Webhooks `product.route.under_review`, `.needs_clarification`, `.activated` exist. [R-guide, A-product, R-webhooks]
- Product configuration request carries `tnc_accepted: true`; bank details include `beneficiary_name`. [A-product]
- Bank verification (penny test) applies to new linked accounts "enabled for this feature"; states `activated`, `verification_pending`, `verification_failed`, `not_activated`; transfers not possible in `verification_pending`; no notification on activation or failure; bank detail changes go through Razorpay support. [R-faq, R-linked]
- Cooling period: "Linked Accounts have a cooling period of 24 hours after which you can initiate transfers." [R-transfers]
- Email uniqueness: unique across one platform's linked accounts, may repeat across different platforms. [R-faq]
- Linked accounts can be given a Dashboard login, can be allowed to issue customer refunds themselves ("Allow Refunds", "due to government regulations, in certain cases"), and can have Refund Credits. [R-linked, R-reversal]
- Repo boundary: the agreed hosted onboarding is Technology Partner OAuth; direct API onboarding requires KYC/bank data the app does not want to hold. Ticket `payment-integration-verification-impl/01` is blocked on that contract. [Repo: `.plan/maps/payment-integration-verification-impl/tickets/01-linked-account-onboarding.md`]

What this means (facts only)
- A Shared location organization (LLP, partnership, private limited, trust, etc.) is a legitimate linked-account subject. It needs business PAN, GST number, and a bank account; members who are individuals (or unregistered proprietors) need owner PAN and a bank account, and GST is N/A or optional for them.
- Each member and the Shared location would each be a separate linked account with its own KYC, activation state and 24 h cooling period. A member who belongs to several Shared locations is still one linked account (one per person; the platform, not the Shared location, is the parent).

## 3. One payment, several transfers, or funds first and onward later

Facts
- Three ways to move funds to a linked account: (1) **Orders**: `transfers` array at order creation, transfer auto-created and settled "after the payment is captured and the order is paid"; API-only, not available in the Dashboard; (2) **Payments**: `POST /v1/payments/:id/transfers` on a captured payment (also from Dashboard); (3) **Direct Transfer**: `POST /v1/transfers` from platform balance, on-demand feature that Razorpay support must enable. [R-transfers, A-orders, A-paytransfer, A-direct]
- Requirements: only captured payments; more than one transfer per `payment_id` is allowed but "the total transfer amount ... should not exceed the captured payment amount"; no transfer once a refund has been initiated; the platform balance must be sufficient. [R-guide]
- Per-transfer fields at order creation: `account`, `amount`, `currency` (INR), `notes` (max 15 pairs x 256 chars), `linked_account_notes` (which note keys the linked account sees), `on_hold`, `on_hold_until`. A transfer amount "cannot exceed the order amount". The order response returns each transfer's `id`, `recipient`, `transfer_status`, `settlement_status`. [A-orders]
- Orders with `partial_payment` enabled cannot carry transfers; INR only. A failed order-transfer is retried on consecutive days, at most 3 retries. [R-transfers]
- The unallocated remainder is the platform's: the fee example has "Your Commission = INR 100" on a INR 1,000 payment with INR 900 transferred, and a two-account example transferring 300 + 700. [R-fees]
- Splitting after the fact: Razorpay says to use Transfers via Payments "when information regarding payment split is decided post customer transaction and/or has some other approval/verification dependencies on the linked accounts". [R-faq]
- Direct transfers are "not necessarily linked to any incoming payments ... can also use this feature for payouts". [R-faq]
- Without Route, "customer payments are fully settled into your primary Razorpay account" and the platform transfers manually (Razorpay Payouts / RazorpayX, "a separate legal entity with its own onboarding process"). [R-faq #10-11]
- Reversal: "The amount specified is debited from the Linked Account balance and credited to your balance" (platform). Nothing in the Route docs lets the platform move money from one linked account to another linked account. [A-reverse]

Options the facts allow or rule out
- **Allowed:** Shared location transfer + member transfers in one order (needs member known when the order is created); or Shared location transfer at order and additional member transfers from the payment after capture (needs the payment captured, no refund started); or all transfers created after capture, with `on_hold` used until the Appointment is delivered.
- **Allowed:** Shared location linked account receives everything; the platform only records Member splits and members are paid by the Shared location outside Razorpay (no Razorpay support needed).
- **Not documented / not a Route primitive:** platform-initiated "pay members from the Shared location linked account's balance". The only Razorpay-side ways to end up paying members are more transfers from the platform side, Direct Transfer, or RazorpayX.
- **Ruled out by Razorpay's own limits:** changing the recipient or amount of an existing transfer in place (only hold/release is patchable); creating member transfers after a refund is initiated; member transfers that push the sum above the captured amount.

## 4. Settlement, holds, reversals, and full refunds

Settlement timing
- Standard domestic settlement cycle is T+2 working days from capture (cycle "subject to bank approval and can vary"). [R-settlements]
- **Conflicting Razorpay statements about linked accounts:** the linked-account page says "Linked Account settlements take 2 working days, regardless of your primary settlement schedule" [R-linked]; the scheduling page says each new linked account defaults to the main account's schedule (example T+2), it can only be set to equal or longer than the main account's, and changes require Razorpay support. [R-settle] Treat T+2 as the default and per-account changes as support-only.
- Per-transfer holds: `on_hold: true` without `on_hold_until` holds indefinitely (settlement_status `on_hold`); `on_hold_until` holds until that time and then settles "on the next business day"; releasing the hold applies the account's schedule (example: hold released on T+15 with a T+10 schedule settles by the next working day). Hold settings can be changed by API or Dashboard. [R-settle, A-hold]
- Transfer states: `created`, `pending`, `processed`, `failed`, `reversed`, `partially_reversed`. Settlement states: `pending`, `on_hold`, `settled`. A failed transfer allows a new transfer request. [R-transfers, R-settle]
- Webhooks: `transfer.processed`, `transfer.failed`, `settlement.processed`. [R-webhooks]

Reversals
- Full or partial, multiple per transfer; possible "even if the funds are settled to a Linked Account, as long as there is a floating balance available"; error "The linked account does not have sufficient balance to process reversal" (HTTP 400). [R-reversal, A-reverse]
- Refund-triggered recovery: refunds are debited from the platform balance; set `reverse_all: true` (Dashboard: "Reverse all Route Transfers as well") to reverse all transfers on the payment before refunding. `reverse_all` works for full refunds and for partial refunds on a payment transferred to a single account; for a partial refund on a payment transferred to several accounts, `reverse_all` "cannot be applied" and you must use the transfer reversal API per transfer. [A-refund, R-reversal]
- Refunds are immediate and cannot be cancelled or reversed once issued; regular refunds carry no fee but the gateway fee and tax on the captured payment are not reversed; if platform balance is below the refund amount the refund waits for more payments or a top-up. Final refund state via `refund.processed`. [R-refundfaq]
- Linked accounts can be enabled to refund customers themselves; refund then comes from their balance or Refund Credits. [R-linked]
- Instant refunds exist as a separate product; chargebacks are handled under the payments disputes docs (no Route-specific chargeback rules found). [R-refundfaq]

Full refund with member transfers already made (what the facts say)
- A full refund of a Shared location Appointment payment with transfers to the Shared location and to N members can be issued with `reverse_all: true`; Razorpay then pulls each transfer back from each linked account before refunding the customer. This needs every linked account to still hold enough balance.
- If a member's linked account has already settled and moved the money onward (or holds less than the transfer), the reversal is rejected for insufficient balance. What `reverse_all` does in that case (whole refund fails, or partial reversal) is not documented (see Unconfirmed). Razorpay's docs do not say who bears the shortfall; the money ultimately comes from the platform balance.
- The app's own "full refunds only" limit is an app scope decision, not a Razorpay limit: Razorpay supports partial refunds too. The partial-refund multi-account caveat above is what a later partial-refund scope would hit.

## 5. Fees, who bears them, limits

Fees [R-pricing, R-fees, R-faq #16]
- "Payment Gateway Fee" charged on the full payment at capture, at the platform's own pricing plan (the docs' 2% is an example, not a published rate).
- "Transfer Fee": 0.25% of each transfer, GST extra. "A fee of 0.25% is charged per transfer to a linked account ... INR 100.25 will be debited from the merchant, and the linked account will be credited with an amount of INR 100." So the platform (merchant) bears it; linked accounts receive the full transfer amount.
- Worked examples from the docs (GST 18%): INR 1,000 payment at 2% gateway fee = INR 23.60; a INR 900 transfer = INR 2.66 fee; split INR 300 + INR 700 = INR 0.89 + INR 2.07 fees. In the two-account example the final balance is minus INR 26.56 and "The transfer happens only if you have an account balance equal to or greater than INR 26.56", i.e. the platform balance must cover the transfer fees.
- Each additional member transfer is a separate 0.25% fee line. The docs do not say whether the transfer fee is returned on reversal.
- The integration guide phrase "total transfer amount (payment amount + fee) should not exceed the captured payment amount" is ambiguous about whether fee counts toward the cap. The fees page states "You must subtract fees and tax to calculate the amount that is to be allowed to transfer" (Dashboard checklist).
- Refunds: no charge; captured-payment fees not returned. [R-refundfaq]

Limits
- Minimum transfer / order: error text says amount must be at least 100 (paise) with prose "INR 100" / "INR 1" inconsistently. [A-orders, A-paytransfer, A-reverse]
- Notes: max 15 key-value pairs, 256 characters each. [A-orders]
- Bulk linked-account upload: 50,000 rows per upload, 11 MB. [R-faq]
- No documented maximum number of linked accounts per platform and no documented maximum number of transfers per order or payment (see Unconfirmed).
- Test-mode linked accounts can be used in live mode and vice versa; live transfers to test-mode-created accounts work. [R-faq #8, R-guide]
- Route supports INR only. [R-faq]

## 6. Regulatory notes

Razorpay/RBI eligibility [R-overview, R-faq, RBI]
- RBI issued "Regulation of Payment Aggregators Directions, 2025" on 15 Sep 2025. Razorpay applies them to Route: to use Route, the platform (the Razorpay merchant) must show turnover > INR 40 lakh domestic (GST-3B "outward taxable supplies", FY25 or FY26) or > INR 5 lakh export (FIRC); a self-declaration is accepted for GST-exempt or first-year businesses. Deadline was 31 Dec 2025; where proofs were not submitted, "Route access has been disabled" and all Route services on denied accounts were discontinued from 1 Jan 2026. Review takes 5-7 business days.
- "Payer-Payee Transparency": the linked account "must directly interface with your customers to provide goods or services", proven by a written confirmation of the Route use case that Razorpay reviews.
- RBI text behind this: PA Directions Table 1, permitted debit iv: payment "to any other account (third party), on specific direction of a merchant ... with an annual turnover above INR 40 lakh ... provided the third party is the payee that interfaces with the payer for purchase / delivery of goods, services or investment products, for the underlying transaction." Also 13(g): "funds due to a merchant are credited in the merchant's bank account only."
- RBI 10(a): a PA "shall aggregate funds only for the merchant with whom it has a contractual relationship"; 10(b): "A PA business shall not carry out marketplace business"; 13(f): a PA "shall ensure that a marketplace onboarded by it does not accept payments for a seller not onboarded on to the marketplace's platform"; 16(a): non-bank PAs hold merchant funds in a separate escrow account with a scheduled commercial bank; 18(h): refunds are routed back through the escrow account unless the merchant manages the refund directly and the payer knows.
- Definitions: "Marketplace: An e-commerce entity which provides an information technology platform ... to facilitate transactions between buyer(s) and seller(s)"; "Merchant: An entity or a marketplace that sells goods, provides services ...". Here Razorpay is the PA and this platform is its merchant (a marketplace). The Directions' escrow and permitted-debit rules bind Razorpay's account, and Razorpay's Route is the mechanism it offers to split.
- Not confirmed by any source read: whether this platform, if it received settled funds in its own bank account and then paid members from its own account (not through Route/Razorpay), would itself be treated as carrying on payment-aggregation. Marked Unconfirmed; needs legal advice, not a docs answer.

GST (Shared location versus member) [CBIC]
- Notification 12/2017-CT(Rate), serial 74: "health care services by a clinical establishment, an authorised medical practitioner or para-medics" are exempt (rate Nil). "Health care services" means services for diagnosis, treatment or care of illness, injury, deformity, abnormality or pregnancy "in any recognised system of medicines in India", excluding hair transplant and cosmetic/plastic surgery (with exceptions). The exemption attaches to the health-care service, so it is not by itself tied to Shared location versus member.
- Razorpay fees (gateway fee, transfer fee) carry 18% GST charged to the platform. [R-fees]
- Not confirmed: whether osteopathy counts as a "recognised system of medicines", whether the Shared location entity qualifies as a "clinical establishment" for exemption, who is the supplier of record when the Shared location is paid but the member delivers, GST on any platform fee/commission, and e-commerce operator tax collection (section 52 TCS / section 9(5)) for this platform. None of the Razorpay pages address invoicing; Razorpay's payment receipt in this repo says "not a tax invoice". [Repo: `payment-integration-verification-impl/map.md` Out of scope]

## 7. Route v1 in this repo, as designed

[Repo] Route v1 per `.plan/maps/payment-integration-verification-impl/map.md`, `payment-integration-verification/tickets/01,04`, and `payment-settings/tickets/03,04`:
- one INR provider account per payment; before-session; full Offering price transferred to the provider; no platform commission; no coupons; no tax invoice; full refunds only; WhatsApp fallback when Route is unavailable.
- Order-level transfers (one transfer object at order creation); `PaymentTransfer` row per transfer attempt; immutable ledger types `capture`, `transfer`, `refund`, `transfer_reversal` (legacy `fee`, `payout`); Razorpay processing/Route fees to be recorded "separately ... rather than assuming they are zero".
- Payment-settings map: platform-held payments use ledger fields "gross amount, discount, refund, platform fee, practitioner payout amount"; weekly default payouts, monthly optional.

## 8. What today's code assumes, and what a Location account with splits breaks

Files read: `src/features/provider-app/payments/{razorpay-connection.server.ts,server.ts,razorpay-connection-environment.ts}`, `src/features/payments/razorpay-route.server.ts`, `src/lib/server/razorpay.ts`, `src/db/schema/service/provider/payment.ts`, migrations `0010`, `0011`, `0012`.

Assumptions that a Shared location payee with Member splits breaks:

1. **A Payment has exactly one owning provider.** `serviceProviderPaymentTable.serviceProviderId` (not null, cascade delete) is the only owner; `listPayments` in `server.ts` filters `serviceProviderPaymentTable.serviceProviderId = providerId`. A Location-account-payee Payment has no owner row for the Shared location or the member; the provider Payments list would show nothing for a delivered Shared location Appointment or would show the wrong one. Cascade delete of a provider would delete Payments that belong to a Shared location.
2. **A Razorpay connection belongs to a provider.** `serviceProviderRazorpayConnectionTable` has `serviceProviderId` only (unique with `environment`); `razorpay-connection.server.ts` resolves status and opt-out via `requireOsteopathyProvider` and writes provider columns (`bookingPaymentMode`, `isPaymentCollectionEnabled`, `paymentSettings`). A Shared location linked account needs its own connection owner (organization), its own opt-in/disconnect, and its own collection settings. `opt-out` today disables collection for the provider; nothing models disabling a Shared location or a member's payout account separately.
3. **Payee resolution follows the Appointment's provider.** `findPaymentContext` loads `appointment.serviceProviderId` -> provider -> active connection for that provider and refuses payment otherwise. A Shared-location booking must resolve the payee from the location's owner (Shared location), and additionally resolve members for splits. The gate `provider.bookingPaymentMode === "platform_collect" && isPaymentCollectionEnabled && paymentSettings.activeProvider === "razorpay"` is a per-provider setting.
4. **One transfer of the full price to one account.** `buildRazorpayOrderPayload` exists twice (`razorpay-route.server.ts` and `lib/server/razorpay.ts`); both emit a single `transfers` entry with `amount = full order amount`, `on_hold: false`. Multi-transfer, partial-amount transfers, per-transfer notes, and `on_hold` are not represented. The order-amount equality checks (`order.amount !== amountToPaise(...)`) are unaffected but the "sum of transfers = order" invariant does not exist.
5. **One `PaymentTransfer` per Payment.** `createRazorpayRouteOrder` inserts a single pending transfer only `if (!transfer)` where it selects the first transfer for the payment (`.limit(1)`). `serviceProviderPaymentTransferTable` has `serviceProviderId` but no recipient (linked-account id, member, Shared location, role), no share, and no split reference; `amount` is the full price.
6. **The transfer's Razorpay id is never stored.** `createRazorpayRouteOrder` writes only `providerReference = order.id` on the Payment; the order response's `transfers[].id` is not saved to `serviceProviderPaymentTransferTable.providerReference`. The `transfer.processed` / `transfer.failed` webhook branch updates rows `where providerReference = entity.id`, which would match nothing today. With N transfers per payment this must be fixed and keyed per transfer.
7. **Ledger has one `serviceProviderId` and no beneficiary.** `serviceProviderPaymentLedgerTable` types are `capture | transfer | refund | transfer_reversal | fee | payout`; rows carry `serviceProviderId`, `paymentId`, optional `paymentTransferId`, `amount`. No Shared location/member beneficiary, no distinction between Shared-location-share and member-share, and `payout` is per-provider (`serviceProviderPayoutTable.serviceProviderId`, schedule weekly/monthly, no beneficiary or split link). Note `fee` entries are described as Razorpay processing and Route fees in the map but no code writes them.
8. **Capture ledger entry books the whole amount to one provider.** Both `verifyRazorpayCheckout` and the webhook write a single `capture` entry `serviceProviderId: payment.serviceProviderId, amount: payment.amount`. No `transfer` ledger entry is written at all by the code read.
9. **Receipts name one provider.** `serviceProviderPaymentReceiptTable` has `providerName` and `serviceProviderId` only; the receipt HTML says "Provider" and "not a tax invoice". The Location-account-as-payee case needs a payee name different from the delivering provider (open tax item on the map).
10. **Full Offering price to the provider; no commission.** The v1 rule, encoded in point 4, means the platform's retained amount is always zero. A Shared location plus splits with any platform fee, or any amount held back for later split, requires a retained remainder (Razorpay supports it; app records do not).
11. **Refund path is not built and assumes one transfer.** No code initiates a refund or `reverse_all`; the webhook only sets Payment `status = refunded` on `refund.processed` (matching by ledger metadata `paymentId` via `json_extract`) and writes no `refund` or `transfer_reversal` ledger entries. `PaymentTransfer.status` has `reversed` but no `partially_reversed`; Razorpay has `partially_reversed`. Ticket `payment-integration-verification-impl/02` (refund) is empty. Refund needs: which linked accounts to reverse, insufficient-balance handling, and per-recipient reversal ledger entries.
12. **Onboarding is unbuilt and provider-scoped.** `startRazorpayRouteOnboarding` returns `{ available: false }`; OAuth contract not available; response type has `onboardingAvailable: false`. A Shared-location-level onboarding (business PAN, GST, bank) and per-member onboarding would both need the same missing contract; the "no KYC or bank data stored by this application" boundary applies to both.
13. **Stakeholders and business type are not modelled.** No field for `business_type`, activation status beyond `pending/active/suspended/disconnected/failed`, or `needs_clarification` requirements; Razorpay's product-configuration states (`requested`, `needs_clarification`, `under_review`, `activated`, `suspended`) do not map one-to-one.
14. **Payout schedule and payment settings are provider-level** (`paymentSettings.payoutSchedule`, `patientCancellationCutoffMinutes`, `noShowRefund`); refund policy for a Shared location would need an owner other than the delivering provider.
15. **Webhook reconciliation is keyed by order/payment id**, which stays valid, but the transfer branch (point 6) and the daily reconciliation design (`payment-integration-verification-impl/03`) assume one transfer per payment.

Assumptions that still hold with a Location account: server-authoritative amount in paise, `partial_payment: false`, INR only, before-session payment, HMAC verification of checkout and webhooks, webhook idempotency on event id, environment isolation (test/live), immutable append-only ledger, Order-level transfers (Razorpay supports N).

## 9. Unconfirmed

Items I could not confirm from a primary source; not guessed.

1. Whether a Shared location entity and its members can both be Razorpay linked accounts under one platform in one flow with no additional Razorpay approval beyond the platform-level Route eligibility; Razorpay's payer-payee review is per platform use case and a Shared location that does not itself deliver treatment may draw a different answer.
2. Whether Razorpay applies Route's payer-payee test to a Shared location organization when members (not the Shared location) actually interface with the customer.
3. Whether the stakeholder API is mandatory for organization business types (the guide lists the step generally; the KYC matrix says owner PAN "No" for organizations).
4. Whether Technology Partner OAuth ("hosted flow") supports organization KYC, and the OAuth contract itself (repo ticket blocked).
5. Any published maximum on linked accounts per platform, or transfers per order/payment.
6. Whether the Route transfer fee is refunded when a transfer is reversed, and whether a reversal itself carries a fee.
7. What `reverse_all: true` does when one or more linked accounts have insufficient balance (whole refund fails, partial success, or refund proceeds from platform balance).
8. Whether a linked account's settlement is T+2 always or follows the platform schedule (the two Razorpay pages conflict, see section 4).
9. The platform's actual gateway pricing plan (docs show 2% as an example only) and whether custom Route pricing applies.
10. Whether existing transfers can have amount or recipient changed in place (only the settlement-hold PATCH is documented).
11. Minimum transfer amount (docs say `at least 100` in paise while prose says INR 100 or INR 1).
12. Whether a platform paying members from its own bank account after settlement is regulated payment aggregation (RBI text read covers PAs and merchants; the platform-as-redistributor case needs legal advice).
13. GST: applicability of the serial-74 exemption to osteopathy and to a Shared location as "clinical establishment"; supplier of record when the Shared location is paid but a member delivers; GST/TCS treatment of any platform fee. Legal or tax advice needed.
14. Direct Transfer availability and terms for this platform (on-demand; must be requested from Razorpay support) and RazorpayX payout terms (separate legal entity).
15. Whether this platform meets the > INR 40 lakh turnover test today (business fact, not a docs fact). If it does not, Route (including Route v1) is unavailable regardless of Shared locations.
