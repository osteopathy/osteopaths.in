import { describe, expect, it } from "vitest";
import {
	amountToPaise,
	buildRazorpayOrderPayload,
	verifyRazorpaySignature,
	verifyRazorpayWebhookSignature,
} from "./razorpay-route.server";

const secret = "test-secret";

async function signature(message: string) {
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
	return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

describe("Razorpay Route helpers", () => {
	it("converts server-owned INR prices to paise without trusting client amounts", () => {
		expect(amountToPaise(1250.5)).toBe(125050);
		expect(() => amountToPaise(0)).toThrow();
	});

	it("builds a full-gross INR transfer payload", () => {
		expect(buildRazorpayOrderPayload("APPOINTMENT1", "acc_route", 1250)).toEqual({
			amount: 125000,
			currency: "INR",
			partial_payment: false,
			receipt: "appointment_APPOINTMENT1",
			transfers: [{ account: "acc_route", amount: 125000, currency: "INR", on_hold: false }],
		});
	});

	it("accepts only valid Checkout signatures", async () => {
		const valid = await signature("order_1|pay_1");
		expect(await verifyRazorpaySignature("order_1", "pay_1", valid, secret)).toBe(true);
		expect(await verifyRazorpaySignature("order_1", "pay_2", valid, secret)).toBe(false);
		expect(await verifyRazorpaySignature("order_1", "pay_1", "not-a-signature", secret)).toBe(false);
	});

	it("accepts only valid raw-body webhook signatures", async () => {
		const body = '{"event":"payment.captured"}';
		const valid = await signature(body);
		expect(await verifyRazorpayWebhookSignature(body, valid, secret)).toBe(true);
		expect(await verifyRazorpayWebhookSignature(`${body} `, valid, secret)).toBe(false);
	});
});
