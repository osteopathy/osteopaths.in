import { describe, expect, it } from "vitest";
import {
	calculateCouponDiscount,
	getRefundDecision,
	isPaymentCollectionAvailable,
	resolvePaymentTiming,
	resolveNextPayoutAt,
} from "./payment-domain";

describe("payment domain", () => {
	it("uses the Offering override and keeps it stable for an Appointment", () => {
		expect(resolvePaymentTiming("before_session", "after_session")).toBe("after_session");
		expect(resolvePaymentTiming("before_session", null)).toBe("before_session");
	});

	it("calculates one fixed or percentage coupon without going below zero", () => {
		expect(calculateCouponDiscount(1000, { kind: "fixed", amount: 120 })).toBe(120);
		expect(calculateCouponDiscount(1000, { kind: "percentage", amount: 15 })).toBe(150);
		expect(calculateCouponDiscount(100, { kind: "fixed", amount: 120 })).toBe(100);
	});

	it("applies provider-configured refund rules", () => {
		const appointmentAt = new Date("2026-08-10T12:00:00Z");
		expect(getRefundDecision({ reason: "provider_cancelled", appointmentAt, now: appointmentAt, patientCutoffMinutes: 60, noShowRefund: false })).toBe("full");
		expect(getRefundDecision({ reason: "patient_cancelled", appointmentAt, now: new Date("2026-08-10T10:30:00Z"), patientCutoffMinutes: 60, noShowRefund: false })).toBe("full");
		expect(getRefundDecision({ reason: "patient_cancelled", appointmentAt, now: new Date("2026-08-10T11:30:01Z"), patientCutoffMinutes: 60, noShowRefund: false })).toBe("none");
		expect(getRefundDecision({ reason: "no_show", appointmentAt, now: appointmentAt, patientCutoffMinutes: 60, noShowRefund: true })).toBe("full");
	});

	it("requires an active provider before collection is available", () => {
		expect(isPaymentCollectionAvailable({ activeProvider: null }, true)).toBe(false);
		expect(isPaymentCollectionAvailable({ activeProvider: "razorpay" }, true)).toBe(false);
		expect(isPaymentCollectionAvailable({ activeProvider: "razorpay", providerConnected: true }, true)).toBe(true);
	});

	it("schedules weekly and monthly payouts from the settlement date", () => {
		expect(resolveNextPayoutAt(new Date("2026-08-10T00:00:00Z"), "weekly").toISOString()).toBe("2026-08-17T00:00:00.000Z");
		expect(resolveNextPayoutAt(new Date("2026-01-31T00:00:00Z"), "monthly").toISOString()).toBe("2026-02-28T00:00:00.000Z");
	});
});
