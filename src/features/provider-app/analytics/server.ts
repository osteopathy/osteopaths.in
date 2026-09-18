import { and, count, eq, gte, lt, notInArray } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderAppointmentTable, serviceProviderClientTable, serviceProviderTable } from "#/db/schema";
import { resolveProviderLocalDateTime } from "#/features/osteopathy/booking-domain";
import { requireOsteopathyProvider } from "../provider-access.server";
import type { AnalyticsMetric, ProviderAnalytics } from "./types";

const EXCLUDED_BOOKING_STATUSES = ["rejected", "withdrawn", "cancelled"] as const;

function nextDate(value: string) {
	const [year, month, day] = value.split("-").map(Number);
	const next = new Date(Date.UTC(year, month - 1, day + 1));
	return [
		next.getUTCFullYear(),
		String(next.getUTCMonth() + 1).padStart(2, "0"),
		String(next.getUTCDate()).padStart(2, "0"),
	].join("-");
}

function validateDate(value: string, label: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${label} must use YYYY-MM-DD format.`);
	const [year, month, day] = value.split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	if (
		date.getUTCFullYear() !== year ||
		date.getUTCMonth() !== month - 1 ||
		date.getUTCDate() !== day
	) {
		throw new Error(`${label} must be a valid calendar date.`);
	}
}

function metricError(error: unknown): AnalyticsMetric {
	console.error("Provider analytics metric failed", error);
	return { value: null, status: "error", errorCode: "METRIC_QUERY_FAILED" };
}

function localDateKey(value: Date, timezone: string) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(value);
	const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
	return `${values.year}-${values.month}-${values.day}`;
}

export async function getProviderAnalytics(
	headers: Headers, serviceSlug: string, input: { from: string; to: string },
): Promise<ProviderAnalytics> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	validateDate(input.from, "The start date");
	validateDate(input.to, "The end date");
	if (input.from > input.to) throw new Error("The analytics start date must not be after the end date.");

	const provider = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.id, providerId),
		columns: { timezone: true },
	});
	if (!provider) throw new Error("Provider not found.");

	const endDate = nextDate(input.to);
	const startAt = resolveProviderLocalDateTime(input.from, "00:00", provider.timezone);
	const endAt = resolveProviderLocalDateTime(endDate, "00:00", provider.timezone);

	const appointmentWhere = and(
		eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
		gte(serviceProviderAppointmentTable.createdAt, startAt),
		lt(serviceProviderAppointmentTable.createdAt, endAt),
		notInArray(serviceProviderAppointmentTable.status, [...EXCLUDED_BOOKING_STATUSES]),
	);
	const clientWhere = and(
		eq(serviceProviderClientTable.serviceProviderId, providerId),
		gte(serviceProviderClientTable.createdAt, startAt),
		lt(serviceProviderClientTable.createdAt, endAt),
		eq(serviceProviderClientTable.status, "active"),
	);
	const completedWhere = and(
		eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
		gte(serviceProviderAppointmentTable.startAt, startAt),
		lt(serviceProviderAppointmentTable.startAt, endAt),
		eq(serviceProviderAppointmentTable.status, "completed"),
	);

	const [appointmentBookings, newClients, completedAppointments, bookingRows] = await Promise.all([
		db.select({ value: count() }).from(serviceProviderAppointmentTable).where(appointmentWhere)
			.then(([row]) => ({ value: Number(row?.value ?? 0), status: "ok" as const }))
			.catch(metricError),
		db.select({ value: count() }).from(serviceProviderClientTable).where(clientWhere)
			.then(([row]) => ({ value: Number(row?.value ?? 0), status: "ok" as const }))
			.catch(metricError),
		db.select({ value: count() }).from(serviceProviderAppointmentTable).where(completedWhere)
			.then(([row]) => ({ value: Number(row?.value ?? 0), status: "ok" as const }))
			.catch(metricError),
		db.select({ createdAt: serviceProviderAppointmentTable.createdAt })
			.from(serviceProviderAppointmentTable)
			.where(appointmentWhere)
			.catch(() => []),
	]);

	const startDay = Date.parse(`${input.from}T00:00:00.000Z`);
	const weekCount = Math.max(
		1,
		Math.ceil((Date.parse(`${endDate}T00:00:00.000Z`) - startDay) / (7 * 24 * 60 * 60 * 1000)),
	);
	const bookingTrend = Array.from({ length: weekCount }, (_, index) => ({
		label: `Week ${index + 1}`,
		value: 0,
	}));
	for (const row of bookingRows) {
		const localDay = localDateKey(new Date(row.createdAt), provider.timezone);
		const dayOffset = Math.floor((Date.parse(`${localDay}T00:00:00.000Z`) - startDay) / (24 * 60 * 60 * 1000));
		const weekIndex = Math.min(bookingTrend.length - 1, Math.max(0, Math.floor(dayOffset / 7)));
		bookingTrend[weekIndex].value += 1;
	}

	return {
		range: { from: input.from, to: input.to, timezone: provider.timezone },
		bookingTrend,
		metrics: { appointmentBookings, newClients, completedAppointments },
	};
}
