import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
	buildRazorpayOrderPayload,
	buildRefundRequestHeaders,
	inrToPaise,
	verifyCheckoutSignature,
	verifyWebhookSignature,
} from "./razorpay";

function signature(secret: string, value: string) {
	return createHmac("sha256", secret).update(value).digest("hex");
}

describe("Razorpay server contract helpers", () => {
	it("converts INR rupees to integer paise and disables partial payment", () => {
		expect(inrToPaise("1250.50")).toBe(125050);
		expect(inrToPaise(10)).toBe(1000);
		expect(buildRazorpayOrderPayload({
			amountRupees: "1250.50",
			receipt: "payment-1",
			linkedAccountId: "acc_route_1",
		})).toMatchObject({
			amount: 125050,
			currency: "INR",
			partial_payment: false,
			transfers: [{ account: "acc_route_1", amount: 125050 }],
		});
		expect(() => inrToPaise("10.005")).toThrow();
	});

	it("verifies Checkout signatures only for the exact order/payment pair", () => {
		const keySecret = "test_key_secret";
		const input = { orderId: "order_1", paymentId: "pay_1", keySecret };
		expect(verifyCheckoutSignature({ ...input, signature: signature(keySecret, "order_1|pay_1") })).toBe(true);
		expect(verifyCheckoutSignature({ ...input, signature: signature(keySecret, "order_1|pay_2") })).toBe(false);
	});

	it("verifies raw-body webhooks with the current or previous secret", () => {
		const rawBody = '{"event":"payment.captured"}';
		expect(verifyWebhookSignature({
			rawBody,
			signature: signature("old_secret", rawBody),
			webhookSecret: "new_secret",
			previousWebhookSecret: "old_secret",
		})).toBe(true);
		expect(verifyWebhookSignature({
			rawBody: `${rawBody} `,
			signature: signature("new_secret", rawBody),
			webhookSecret: "new_secret",
		})).toBe(false);
	});

	it("builds a stable refund idempotency header", () => {
		expect(buildRefundRequestHeaders({ idempotencyKey: "refund-appointment-1" })[
			"X-Refund-Idempotency"
		]).toBe("refund-appointment-1");
	});
});
