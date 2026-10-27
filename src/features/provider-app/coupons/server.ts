import { DEFAULT_TIME_ZONE } from "#/lib/time-zone";
import { asc, eq } from "drizzle-orm";
import { calendarDateInZone, endOfDayInZone, isCalendarDate } from "#/features/osteopathy/calendar-date";
import { requireOsteopathyProvider } from "../provider-access.server";

export type CouponInput = {
	code: string;
	discountKind: "fixed" | "percentage";
	discountAmount: number;
	/** The last day the coupon can be used, as YYYY-MM-DD in the provider's time zone. */
	expiresOn?: string | null;
	usageLimit?: number | null;
};

export type CouponRecord = {
	id: string;
	code: string;
	discountKind: "fixed" | "percentage";
	discountAmount: number;
	expiresAt: number | null;
	/** The day `expiresAt` falls on in the provider's time zone. */
	expiresOn: string | null;
	usageLimit: number | null;
	usageCount: number;
	isActive: boolean;
	createdAt: number;
};

function toTimestamp(value: Date | number | null): number | null {
	if (value == null) return null;
	return value instanceof Date ? value.getTime() : value;
}

function toTimestampRequired(value: Date | number): number {
	return value instanceof Date ? value.getTime() : value;
}

async function getProviderTimezone(providerId: string): Promise<string> {
	const [{ db }, { serviceProviderTable }] = await Promise.all([import("#/db"), import("#/db/schema")]);
	const row = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId), columns: { timezone: true } });
	return row?.timezone ?? DEFAULT_TIME_ZONE;
}

function expiryDay(value: Date | number | null, timezone: string): string | null {
	return value == null ? null : calendarDateInZone(new Date(value), timezone);
}

function normalizeCouponInput(input: CouponInput, timezone: string) {
	const code = input.code?.trim().toUpperCase();
	if (!code) throw new Error("Coupon code is required.");
	if (code.length < 3) throw new Error("Coupon code must be at least 3 characters.");
	if (!["fixed", "percentage"].includes(input.discountKind)) throw new Error("Discount kind must be fixed or percentage.");
	if (!Number.isFinite(input.discountAmount) || input.discountAmount <= 0) throw new Error("Discount amount must be greater than zero.");
	if (input.discountKind === "percentage" && input.discountAmount > 100) throw new Error("Percentage discount cannot exceed 100%.");
	if (input.usageLimit != null && (!Number.isFinite(input.usageLimit) || input.usageLimit < 1)) throw new Error("Usage limit must be at least 1.");
	if (input.expiresOn && !isCalendarDate(input.expiresOn)) throw new Error("Choose a valid expiry date.");

	return {
		code,
		discountKind: input.discountKind,
		discountAmount: Math.round(input.discountAmount * 100) / 100,
		// Usable all day on the chosen date, so it ends with that day in the provider's zone.
		expiresAt: input.expiresOn ? endOfDayInZone(input.expiresOn, timezone).getTime() : null,
		usageLimit: input.usageLimit ?? null,
	};
}

export async function listCoupons(headers: Headers, serviceSlug: string): Promise<CouponRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderCouponTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const rows = await db
		.select({
			id: serviceProviderCouponTable.id,
			code: serviceProviderCouponTable.code,
			discountKind: serviceProviderCouponTable.discountKind,
			discountAmount: serviceProviderCouponTable.discountAmount,
			expiresAt: serviceProviderCouponTable.expiresAt,
			usageLimit: serviceProviderCouponTable.usageLimit,
			usageCount: serviceProviderCouponTable.usageCount,
			isActive: serviceProviderCouponTable.isActive,
			createdAt: serviceProviderCouponTable.createdAt,
		})
		.from(serviceProviderCouponTable)
		.where(eq(serviceProviderCouponTable.serviceProviderId, providerId))
		.orderBy(asc(serviceProviderCouponTable.createdAt));

	const timezone = await getProviderTimezone(providerId);
	return rows.map((row) => ({
		...row,
		expiresAt: toTimestamp(row.expiresAt),
		expiresOn: expiryDay(row.expiresAt, timezone),
		createdAt: toTimestampRequired(row.createdAt),
	}));
}

export async function createCoupon(headers: Headers, serviceSlug: string, input: CouponInput): Promise<CouponRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const timezone = await getProviderTimezone(providerId);
	const normalized = normalizeCouponInput(input, timezone);
	const [{ db }, { serviceProviderCouponTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const [created] = await db
		.insert(serviceProviderCouponTable)
		.values({
			serviceProviderId: providerId,
			code: normalized.code,
			discountKind: normalized.discountKind,
			discountAmount: normalized.discountAmount,
			expiresAt: normalized.expiresAt != null ? new Date(normalized.expiresAt) : null,
			usageLimit: normalized.usageLimit,
		})
		.returning({
			id: serviceProviderCouponTable.id,
			code: serviceProviderCouponTable.code,
			discountKind: serviceProviderCouponTable.discountKind,
			discountAmount: serviceProviderCouponTable.discountAmount,
			expiresAt: serviceProviderCouponTable.expiresAt,
			usageLimit: serviceProviderCouponTable.usageLimit,
			usageCount: serviceProviderCouponTable.usageCount,
			isActive: serviceProviderCouponTable.isActive,
			createdAt: serviceProviderCouponTable.createdAt,
		});

	if (!created) throw new Error("Unable to create coupon.");
	return {
		...created,
		expiresAt: toTimestamp(created.expiresAt),
		expiresOn: expiryDay(created.expiresAt, timezone),
		createdAt: toTimestampRequired(created.createdAt),
	};
}

export async function updateCoupon(headers: Headers, serviceSlug: string, id: string, input: CouponInput): Promise<CouponRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const timezone = await getProviderTimezone(providerId);
	const normalized = normalizeCouponInput(input, timezone);
	const [{ db }, { serviceProviderCouponTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const existing = await db.query.serviceProviderCouponTable.findFirst({
		where: eq(serviceProviderCouponTable.id, id),
	});
	if (!existing || existing.serviceProviderId !== providerId) throw new Error("Coupon not found.");
	if (existing.usageCount > 0) throw new Error("Cannot edit a coupon that has already been used.");

	const [updated] = await db
		.update(serviceProviderCouponTable)
		.set({
			code: normalized.code,
			discountKind: normalized.discountKind,
			discountAmount: normalized.discountAmount,
			expiresAt: normalized.expiresAt != null ? new Date(normalized.expiresAt) : null,
			usageLimit: normalized.usageLimit,
		})
		.where(eq(serviceProviderCouponTable.id, id))
		.returning({
			id: serviceProviderCouponTable.id,
			code: serviceProviderCouponTable.code,
			discountKind: serviceProviderCouponTable.discountKind,
			discountAmount: serviceProviderCouponTable.discountAmount,
			expiresAt: serviceProviderCouponTable.expiresAt,
			usageLimit: serviceProviderCouponTable.usageLimit,
			usageCount: serviceProviderCouponTable.usageCount,
			isActive: serviceProviderCouponTable.isActive,
			createdAt: serviceProviderCouponTable.createdAt,
		});

	if (!updated) throw new Error("Unable to update coupon.");
	return {
		...updated,
		expiresAt: toTimestamp(updated.expiresAt),
		expiresOn: expiryDay(updated.expiresAt, timezone),
		createdAt: toTimestampRequired(updated.createdAt),
	};
}

export async function toggleCouponActive(headers: Headers, serviceSlug: string, id: string, isActive: boolean): Promise<{ ok: true }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderCouponTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const existing = await db.query.serviceProviderCouponTable.findFirst({
		where: eq(serviceProviderCouponTable.id, id),
	});
	if (!existing || existing.serviceProviderId !== providerId) throw new Error("Coupon not found.");

	await db
		.update(serviceProviderCouponTable)
		.set({ isActive })
		.where(eq(serviceProviderCouponTable.id, id));

	return { ok: true };
}

export async function deleteCoupon(headers: Headers, serviceSlug: string, id: string): Promise<{ ok: true }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderCouponTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const existing = await db.query.serviceProviderCouponTable.findFirst({
		where: eq(serviceProviderCouponTable.id, id),
	});
	if (!existing || existing.serviceProviderId !== providerId) throw new Error("Coupon not found.");
	if (existing.usageCount > 0) throw new Error("Cannot delete a coupon that has already been used.");

	await db.delete(serviceProviderCouponTable).where(eq(serviceProviderCouponTable.id, id));
	return { ok: true };
}

export function validateCouponForAppointment(coupon: CouponRecord, appointmentAmount: number): { valid: boolean; error?: string } {
	if (!coupon.isActive) return { valid: false, error: "This coupon is no longer active." };
	if (coupon.expiresAt && Date.now() > coupon.expiresAt) return { valid: false, error: "This coupon has expired." };
	if (coupon.usageLimit != null && coupon.usageCount >= coupon.usageLimit) return { valid: false, error: "This coupon has reached its usage limit." };
	if (coupon.discountKind === "percentage" && coupon.discountAmount > 100) return { valid: false, error: "Invalid coupon discount." };
	if (appointmentAmount <= 0) return { valid: false, error: "No amount to apply a discount to." };
	return { valid: true };
}
