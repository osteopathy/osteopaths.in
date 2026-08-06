import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderAppointmentDeliveryAttemptTable,
	serviceProviderAppointmentTable,
	serviceProviderBookingSubmissionTable,
	serviceProviderClientTable,
	serviceProviderDateWiseScheduleTable,
	serviceProviderOfferingTable,
	serviceProviderTable,
	serviceProviderWeeklyHoursTable,
} from "#/db/schema";
import {
	bookingPolicyFromProvider,
	bookingPolicyMessage,
	bookingPolicyViolation,
	isWithinAvailability,
	normalizeBookingPhone,
	normalizeWeekday,
	resolveInitialAppointmentStatus,
	resolveProviderLocalDateTime,
} from "./booking-domain";
import type { ProviderBookingDeliveryMode } from "./types";

const DEFAULT_DURATION_MINUTES = 30;

export type PublicBookingInput = {
	providerUsername: string;
	name: string;
	phone: string;
	email?: string;
	appointmentDate: string;
	startTime: string;
	offeringId?: string;
	notes?: string;
	idempotencyKey: string;
};

export type PublicBookingResult = {
	mode: ProviderBookingDeliveryMode;
	whatsappNumber: string | null;
	appointment: typeof serviceProviderAppointmentTable.$inferSelect | null;
	deliveryStatus: "not_applicable" | "pending" | "sent" | "failed";
	replayed: boolean;
};

export type PublicBookingAvailability = {
	timezone: string;
	dates: Array<{ value: string; label: string; times: string[] }>;
};

export class BookingError extends Error {
	constructor(
		public readonly code: "validation" | "provider_unavailable" | "slot_unavailable" | "duplicate_replay" | "persistence" | "delivery",
		message: string,
		public readonly policyCode?: "outside_availability" | "overlap" | "maximum_advance" | "minimum_notice" | "daily_limit",
	) {
		super(message);
		this.name = "BookingError";
	}
}

function providerWeekday(date: string, timezone: string) {
	const weekday = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short" }).format(
		new Date(`${date}T12:00:00.000Z`),
	);
	return weekday as "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
}

function addCalendarDays(date: string, days: number) {
	const value = new Date(`${date}T12:00:00.000Z`);
	value.setUTCDate(value.getUTCDate() + days);
	return value.toISOString().slice(0, 10);
}

function formatDateLabel(date: string, timezone: string) {
	return new Intl.DateTimeFormat(undefined, { timeZone: timezone, weekday: "short", month: "short", day: "numeric" })
		.format(new Date(`${date}T12:00:00.000Z`));
}

function localDateNow(timezone: string, now = new Date()) {
	const parts = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
	const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
	return `${values.year}-${values.month}-${values.day}`;
}

export async function getPublicBookingAvailability(
	providerUsername: string,
	durationMinutes: number,
	now = new Date(),
): Promise<PublicBookingAvailability> {
	const provider = await db.query.serviceProviderTable.findFirst({
		where: and(eq(serviceProviderTable.username, providerUsername.trim()), eq(serviceProviderTable.status, "active"), eq(serviceProviderTable.isPublic, true)),
	});
	if (!provider) throw new BookingError("provider_unavailable", "Provider not found.");
	const duration = Number.isFinite(durationMinutes) && durationMinutes > 0 ? durationMinutes : DEFAULT_DURATION_MINUTES;
	const appointments = await db.query.serviceProviderAppointmentTable.findMany({
		where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
		columns: { startAt: true, endAt: true, status: true },
	});
	const policy = bookingPolicyFromProvider(provider);
	const firstDate = localDateNow(provider.timezone, now);
	const days = policy.maxAdvanceBookingDays != null && policy.maxAdvanceBookingDays >= 0
		? policy.maxAdvanceBookingDays
		: 90;
	const lastDate = addCalendarDays(firstDate, days);
	const [weeklyHours, dateWiseSchedules] = await Promise.all([
		db
			.select({
				weekday: serviceProviderWeeklyHoursTable.weekday,
				start: serviceProviderWeeklyHoursTable.startTime,
				end: serviceProviderWeeklyHoursTable.endTime,
			})
			.from(serviceProviderWeeklyHoursTable)
			.where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, provider.id)),
		db
			.select({
				date: serviceProviderDateWiseScheduleTable.date,
				start: serviceProviderDateWiseScheduleTable.startTime,
				end: serviceProviderDateWiseScheduleTable.endTime,
				disabled: serviceProviderDateWiseScheduleTable.disabled,
			})
			.from(serviceProviderDateWiseScheduleTable)
			.where(and(
				eq(serviceProviderDateWiseScheduleTable.serviceProviderId, provider.id),
				gte(serviceProviderDateWiseScheduleTable.date, firstDate),
				lte(serviceProviderDateWiseScheduleTable.date, lastDate),
			)),
	]);
	const overridesByDate = new Map<string, typeof dateWiseSchedules>();
	for (const schedule of dateWiseSchedules) {
		const schedules = overridesByDate.get(schedule.date) ?? [];
		schedules.push(schedule);
		overridesByDate.set(schedule.date, schedules);
	}
	const dates: PublicBookingAvailability["dates"] = [];

	for (let day = 0; day <= days; day += 1) {
		const date = addCalendarDays(firstDate, day);
		const overrides = overridesByDate.get(date);
		const intervals = overrides
			? overrides
				.filter((interval) => !interval.disabled && interval.start && interval.end)
				.map((interval) => ({ start: interval.start as string, end: interval.end as string }))
			: weeklyHours
				.filter((interval) => {
					try {
						return normalizeWeekday(String(interval.weekday)) === providerWeekday(date, provider.timezone);
					} catch {
						return false;
					}
				})
				.map((interval) => ({ start: interval.start as string, end: interval.end as string }));
		const times: string[] = [];
		for (const interval of intervals) {
			const [startHour, startMinute] = interval.start.split(":").map(Number);
			const [endHour, endMinute] = interval.end.split(":").map(Number);
			let minutes = startHour * 60 + startMinute;
			const endMinutes = endHour * 60 + endMinute;
			let intervalStart: Date;
			let intervalEnd: Date;
			try {
				intervalStart = resolveProviderLocalDateTime(date, interval.start, provider.timezone);
				intervalEnd = resolveProviderLocalDateTime(date, interval.end, provider.timezone);
			} catch {
				continue;
			}
			const crossesTimezoneTransition = intervalEnd.getTime() - intervalStart.getTime()
				!== (endMinutes - (startHour * 60 + startMinute)) * 60_000;
			while (minutes + duration <= endMinutes) {
				const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
				try {
					const startAt = crossesTimezoneTransition
						? resolveProviderLocalDateTime(date, time, provider.timezone)
						: new Date(intervalStart.getTime() + (minutes - (startHour * 60 + startMinute)) * 60_000);
					const endAt = new Date(startAt.getTime() + duration * 60_000);
					const bufferedStart = startAt.getTime() - provider.bufferBeforeMinutes * 60_000;
					const bufferedEnd = endAt.getTime() + provider.bufferAfterMinutes * 60_000;
					const isInsideInterval = bufferedStart >= intervalStart.getTime() && bufferedEnd <= intervalEnd.getTime();
					if (isInsideInterval && !bookingPolicyViolation({ startAt, endAt }, appointments, policy, provider.timezone, now)) {
						times.push(time);
					}
				} catch {
					// Skip nonexistent or ambiguous local times around DST transitions.
				}
				minutes += 15;
			}
		}
		if (times.length) dates.push({ value: date, label: formatDateLabel(date, provider.timezone), times: [...new Set(times)] });
	}
	return { timezone: provider.timezone, dates };
}

export async function availabilityIntervals(
	transaction: Pick<typeof db, "select" | "query">,
	providerId: string,
	date: string,
	timezone: string,
) {
	const overrides = await transaction
		.select({ start: serviceProviderDateWiseScheduleTable.startTime, end: serviceProviderDateWiseScheduleTable.endTime, disabled: serviceProviderDateWiseScheduleTable.disabled })
		.from(serviceProviderDateWiseScheduleTable)
		.where(and(eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId), eq(serviceProviderDateWiseScheduleTable.date, date)));

	if (overrides.length > 0) {
		return overrides.filter((interval) => !interval.disabled && interval.start && interval.end).map((interval) => ({ start: interval.start as string, end: interval.end as string }));
	}

	const weeklyHours = await transaction
		.select({
			weekday: serviceProviderWeeklyHoursTable.weekday,
			start: serviceProviderWeeklyHoursTable.startTime,
			end: serviceProviderWeeklyHoursTable.endTime,
		})
		.from(serviceProviderWeeklyHoursTable)
		.where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId));

	const weekday = providerWeekday(date, timezone);
	return weeklyHours.filter((interval) => {
		try {
			return normalizeWeekday(String(interval.weekday)) === weekday;
		} catch {
			return false;
		}
	});
}

function validateInput(input: PublicBookingInput) {
	const providerUsername = input.providerUsername.trim();
	const name = input.name.trim();
	const phone = input.phone.trim();
	const normalizedPhone = normalizeBookingPhone(phone);
	const idempotencyKey = input.idempotencyKey.trim();
	if (!providerUsername) throw new BookingError("validation", "Provider username is required.");
	if (!name) throw new BookingError("validation", "Your name is required.");
	if (normalizedPhone.length < 7) throw new BookingError("validation", "A valid phone number is required.");
	if (!idempotencyKey || idempotencyKey.length > 120) throw new BookingError("validation", "A valid booking submission key is required.");
	return { providerUsername, name, phone, normalizedPhone, idempotencyKey, email: input.email?.trim() || "", notes: input.notes?.trim() || null };
}

export async function createPublicBooking(_headers: Headers, input: PublicBookingInput): Promise<PublicBookingResult> {
	const normalized = validateInput(input);
	// libsql's default write transaction is BEGIN IMMEDIATE. Starting it before
	// reading the provider and reservations serializes the whole booking critical
	// section against other appointment writers.
	return db.transaction(async (transaction) => {
		const provider = await transaction.query.serviceProviderTable.findFirst({
			where: and(eq(serviceProviderTable.username, normalized.providerUsername), eq(serviceProviderTable.status, "active"), eq(serviceProviderTable.isPublic, true)),
		});
		if (!provider) throw new BookingError("provider_unavailable", "Provider not found.");

		const mode: ProviderBookingDeliveryMode = provider.bookingDeliveryMode === "wa_redirect"
			? "wa_redirect"
			: provider.bookingDeliveryMode === "both" ? "both" : "platform";
		const whatsappNumber = provider.whatsappNumber?.trim() || provider.supportPhone?.trim() || null;
		if (mode === "wa_redirect") {
			return { mode, whatsappNumber, appointment: null, deliveryStatus: whatsappNumber ? "pending" : "failed", replayed: false };
		}

		const existingSubmission = await transaction
			.select({ appointmentId: serviceProviderBookingSubmissionTable.appointmentId })
			.from(serviceProviderBookingSubmissionTable)
			.where(and(eq(serviceProviderBookingSubmissionTable.serviceProviderId, provider.id), eq(serviceProviderBookingSubmissionTable.idempotencyKey, normalized.idempotencyKey)))
			.limit(1);
		if (existingSubmission[0]) {
			const appointment = await transaction.query.serviceProviderAppointmentTable.findFirst({ where: eq(serviceProviderAppointmentTable.id, existingSubmission[0].appointmentId) });
			if (!appointment) throw new BookingError("persistence", "The original booking could not be recovered.");
			const deliveryStatus = mode === "both" && !whatsappNumber
				? "failed"
				: appointment.notificationStatus as PublicBookingResult["deliveryStatus"];
			return { mode, whatsappNumber, appointment, deliveryStatus, replayed: true };
		}

		const offering = input.offeringId?.trim()
			? await transaction.query.serviceProviderOfferingTable.findFirst({ where: and(eq(serviceProviderOfferingTable.id, input.offeringId.trim()), eq(serviceProviderOfferingTable.serviceProviderId, provider.id)) })
			: undefined;
		if (input.offeringId?.trim() && !offering) throw new BookingError("validation", "Offering not found.");
		if (!input.appointmentDate || !input.startTime) throw new BookingError("validation", "Appointment date and start time are required.");

		const startAt = resolveProviderLocalDateTime(input.appointmentDate, input.startTime, provider.timezone);
		const endAt = new Date(startAt.getTime() + (offering?.durationMinutes ?? DEFAULT_DURATION_MINUTES) * 60_000);
		const intervals = await availabilityIntervals(transaction, provider.id, input.appointmentDate, provider.timezone);
		if (!isWithinAvailability(startAt, endAt, intervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingError("slot_unavailable", bookingPolicyMessage("outside_availability"), "outside_availability");
		}

		const appointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
			columns: { startAt: true, endAt: true, status: true },
		});
		const policyViolation = bookingPolicyViolation(
			{ startAt, endAt },
			appointments,
			bookingPolicyFromProvider(provider),
			provider.timezone,
		);
		if (policyViolation) {
			throw new BookingError("slot_unavailable", bookingPolicyMessage(policyViolation), policyViolation);
		}

		const existingClient = await transaction.query.serviceProviderClientTable.findFirst({
			where: and(eq(serviceProviderClientTable.serviceProviderId, provider.id), eq(serviceProviderClientTable.normalizedPhone, normalized.normalizedPhone)),
		});
		if (existingClient?.status === "blocked") throw new BookingError("validation", "This phone number cannot request an appointment with this provider.");
		const client = existingClient
			? (await transaction.update(serviceProviderClientTable).set({ name: normalized.name, email: normalized.email || existingClient.email, phone: normalized.phone, status: "active" }).where(eq(serviceProviderClientTable.id, existingClient.id)).returning())[0]
			: (await transaction.insert(serviceProviderClientTable).values({ serviceProviderId: provider.id, name: normalized.name, email: normalized.email || null, phone: normalized.phone, normalizedPhone: normalized.normalizedPhone, status: "active" }).returning())[0];
		if (!client) throw new BookingError("persistence", "Unable to create the client record.");

		// Keep this recheck immediately before the appointment write. It is
		// intentionally in the same serialized transaction as the insert.
		const finalIntervals = await availabilityIntervals(transaction, provider.id, input.appointmentDate, provider.timezone);
		if (!isWithinAvailability(startAt, endAt, finalIntervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingError("slot_unavailable", bookingPolicyMessage("outside_availability"), "outside_availability");
		}
		const finalAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
			columns: { startAt: true, endAt: true, status: true },
		});
		const finalPolicyViolation = bookingPolicyViolation(
			{ startAt, endAt },
			finalAppointments,
			bookingPolicyFromProvider(provider),
			provider.timezone,
		);
		if (finalPolicyViolation) {
			const message = finalPolicyViolation === "maximum_advance"
				? "That date is too far in advance to book."
				: finalPolicyViolation === "minimum_notice"
					? "That appointment does not meet the provider's minimum notice."
					: finalPolicyViolation === "daily_limit"
						? "The provider has reached the appointment limit for that day."
						: "That time is no longer available.";
			throw new BookingError("slot_unavailable", message, finalPolicyViolation);
		}

		const [appointment] = await transaction.insert(serviceProviderAppointmentTable).values({
			serviceProviderId: provider.id,
			offeringId: offering?.id ?? null,
			clientId: client.id,
			patientName: normalized.name,
			patientEmail: normalized.email,
			patientPhone: normalized.phone,
			notes: normalized.notes,
			source: "platform_online",
			createdByRole: "client",
			status: resolveInitialAppointmentStatus(provider.approvalMode, Boolean(existingClient)),
			notificationStatus: "not_applicable",
			startAt,
			endAt,
		}).returning();
		if (!appointment) throw new BookingError("persistence", "Unable to create the appointment.");

		await transaction.insert(serviceProviderBookingSubmissionTable).values({ serviceProviderId: provider.id, idempotencyKey: normalized.idempotencyKey, appointmentId: appointment.id });
		if (mode === "both") {
			await transaction.insert(serviceProviderAppointmentDeliveryAttemptTable).values({ appointmentId: appointment.id, channel: "whatsapp", status: whatsappNumber ? "pending" : "failed", failureCategory: whatsappNumber ? null : "missing_destination" });
		}

		const deliveryStatus = mode === "both" && !whatsappNumber
			? "failed"
			: appointment.notificationStatus as PublicBookingResult["deliveryStatus"];
		return { mode, whatsappNumber, appointment, deliveryStatus, replayed: false };
	});
}
