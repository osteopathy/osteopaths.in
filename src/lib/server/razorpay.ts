import { createHmac, timingSafeEqual } from "node:crypto";

export const RAZORPAY_API_BASE_URL = "https://api.razorpay.com/v1";
export const RAZORPAY_CURRENCY = "INR";

export type RazorpayEnvironment = "test" | "live";

export type RazorpayConfig = {
	keyId: string;
	keySecret: string;
	webhookSecret: string;
	previousWebhookSecret?: string;
	environment: RazorpayEnvironment;
	apiBaseUrl: string;
};

/** Read credentials at call time so rotations do not require a module reload. */
export function getRazorpayConfig(): RazorpayConfig {
	const keyId = process.env.RAZORPAY_KEY_ID;
	const keySecret = process.env.RAZORPAY_KEY_SECRET;
	const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

	if (!keyId || !keySecret || !webhookSecret) {
		throw new Error("Razorpay server credentials are not configured");
	}

	const environment = process.env.RAZORPAY_ENVIRONMENT;
	if (environment !== "test" && environment !== "live") {
		throw new Error("RAZORPAY_ENVIRONMENT must be test or live");
	}

	return {
		keyId,
		keySecret,
		webhookSecret,
		previousWebhookSecret: process.env.RAZORPAY_PREVIOUS_WEBHOOK_SECRET || undefined,
		environment,
		apiBaseUrl: process.env.RAZORPAY_API_BASE_URL || RAZORPAY_API_BASE_URL,
	};
}

export type RazorpayOrderInput = {
	amountRupees: number | string;
	receipt: string;
	notes?: Record<string, string>;
	linkedAccountId?: string;
};

export type RazorpayOrderPayload = {
	amount: number;
	currency: typeof RAZORPAY_CURRENCY;
	receipt: string;
	partial_payment: false;
	notes?: Record<string, string>;
	transfers?: Array<{
		account: string;
		amount: number;
		currency: typeof RAZORPAY_CURRENCY;
		on_hold: false;
	}>;
};

/** Convert INR rupees into Razorpay's integer paise amount without floating point drift. */
export function inrToPaise(amountRupees: number | string): number {
	const value = typeof amountRupees === "number" ? amountRupees.toString() : amountRupees.trim();
	if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
		throw new Error("INR amount must be a non-negative amount with at most two decimals");
	}

	const [rupees, paise = ""] = value.split(".");
	const amount = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
	if (!Number.isSafeInteger(amount) || amount <= 0) {
		throw new Error("INR amount must be greater than zero and safely representable");
	}
	return amount;
}

export function buildRazorpayOrderPayload(input: RazorpayOrderInput): RazorpayOrderPayload {
	const amount = inrToPaise(input.amountRupees);
	return {
		amount,
		currency: RAZORPAY_CURRENCY,
		receipt: input.receipt,
		partial_payment: false,
		...(input.notes ? { notes: input.notes } : {}),
		...(input.linkedAccountId
			? {
					transfers: [{
						account: input.linkedAccountId,
						amount,
						currency: RAZORPAY_CURRENCY,
						on_hold: false,
					}],
				}
			: {}),
	};
}

function safeHexEqual(expected: string, actual: string): boolean {
	if (!/^[a-f\d]+$/i.test(actual) || actual.length !== expected.length) return false;
	return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(actual, "hex"));
}

function hmacHex(secret: string, value: string): string {
	return createHmac("sha256", secret).update(value, "utf8").digest("hex");
}

export function verifyCheckoutSignature(input: {
	orderId: string;
	paymentId: string;
	signature: string;
	keySecret: string;
}): boolean {
	return safeHexEqual(
		hmacHex(input.keySecret, `${input.orderId}|${input.paymentId}`),
		input.signature,
	);
}

export function verifyWebhookSignature(input: {
	rawBody: string;
	signature: string;
	webhookSecret: string;
	previousWebhookSecret?: string;
}): boolean {
	return [input.webhookSecret, input.previousWebhookSecret]
		.filter((secret): secret is string => Boolean(secret))
		.some((secret) => safeHexEqual(hmacHex(secret, input.rawBody), input.signature));
}

/** Headers for a refund request. Reuse the same key and body on every retry. */
export function buildRefundRequestHeaders(input: {
	idempotencyKey: string;
	config?: Pick<RazorpayConfig, "keyId" | "keySecret">;
}): Record<string, string> {
	if (!/^[A-Za-z0-9._:-]{1,128}$/.test(input.idempotencyKey)) {
		throw new Error("Refund idempotency key must be a stable ASCII token");
	}
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		"X-Refund-Idempotency": input.idempotencyKey,
	};
	if (input.config) {
		headers.Authorization = `Basic ${Buffer.from(`${input.config.keyId}:${input.config.keySecret}`).toString("base64")}`;
	}
	return headers;
}
