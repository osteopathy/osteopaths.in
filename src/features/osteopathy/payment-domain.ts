export type PaymentTiming = "before_session" | "after_session";
export type PayoutSchedule = "weekly" | "monthly";
export type CouponDiscount = { kind: "fixed" | "percentage"; amount: number };
export type RefundReason = "provider_cancelled" | "patient_cancelled" | "no_show";

export function resolvePaymentTiming(providerDefault: PaymentTiming, offeringOverride: PaymentTiming | null): PaymentTiming {
	return offeringOverride ?? providerDefault;
}

export function calculateCouponDiscount(total: number, coupon: CouponDiscount): number {
	if (total <= 0 || coupon.amount <= 0) return 0;
	const discount = coupon.kind === "percentage" ? total * (coupon.amount / 100) : coupon.amount;
	return Math.min(total, Math.max(0, Math.round(discount * 100) / 100));
}

export function getRefundDecision(input: {
	reason: RefundReason;
	appointmentAt: Date;
	now: Date;
	patientCutoffMinutes: number;
	noShowRefund: boolean;
}): "full" | "none" {
	if (input.reason === "provider_cancelled") return "full";
	if (input.reason === "no_show") return input.noShowRefund ? "full" : "none";
	const cutoffAt = new Date(input.appointmentAt.getTime() - input.patientCutoffMinutes * 60_000);
	return input.now <= cutoffAt ? "full" : "none";
}

export function isPaymentCollectionAvailable(settings: { activeProvider: string | null; providerConnected?: boolean }, enabled: boolean): boolean {
	return enabled && Boolean(settings.activeProvider) && settings.providerConnected === true;
}

export function resolveNextPayoutAt(settlementAt: Date, schedule: PayoutSchedule): Date {
	if (schedule === "weekly") return new Date(settlementAt.getTime() + 7 * 24 * 60 * 60_000);
	const next = new Date(Date.UTC(settlementAt.getUTCFullYear(), settlementAt.getUTCMonth() + 1, 1));
	const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
	return new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth(), Math.min(settlementAt.getUTCDate(), lastDay), settlementAt.getUTCHours(), settlementAt.getUTCMinutes(), settlementAt.getUTCSeconds(), settlementAt.getUTCMilliseconds()));
}
