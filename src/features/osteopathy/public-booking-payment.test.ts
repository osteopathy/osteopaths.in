import { describe, expect, it } from "vitest";
import { resolvePublicBookingPaymentState } from "./public-booking-payment";
import type { PublicBookingResult } from "./public-booking.server";

describe("public booking payment entry", () => {
	it("fails closed when there is no booking result", () => {
		expect(resolvePublicBookingPaymentState(null)).toMatchObject({
			kind: "disabled",
			reason: "missing_public_capability",
		});
	});

	it("does not turn an anonymous appointment ID into a payment capability", () => {
		const result = {
			appointment: { id: "appointment-that-must-not-be-used" },
		} as PublicBookingResult;

		expect(resolvePublicBookingPaymentState(result)).toMatchObject({
			kind: "disabled",
			reason: "missing_public_capability",
		});
	});

	it("enables Checkout only for a server-issued capability and eligible appointment", () => {
		const result = {
			paymentCapability: "server-issued-capability",
			appointment: {
				id: "appointment-1",
				paymentStatus: "pending",
				paymentTiming: "before_session",
			},
		} as PublicBookingResult;

		expect(resolvePublicBookingPaymentState(result)).toMatchObject({
			kind: "enabled",
			capability: "server-issued-capability",
		});
	});
});
