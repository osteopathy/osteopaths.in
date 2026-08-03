import { and, eq } from "drizzle-orm";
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
	hasAppointmentOverlap,
	isWithinAvailability,
	normalizeBookingPhone,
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

export class BookingError extends Error {
	constructor(
		public readonly code: "validation" | "provider_unavailable" | "slot_unavailable" | "duplicate_replay" | "persistence" | "delivery",
		message: string,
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

export async function availabilityIntervals(
	transaction: Parameters<Parameters<typeof db.transaction>[0]>[0],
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

	return transaction
		.select({ start: serviceProviderWeeklyHoursTable.startTime, end: serviceProviderWeeklyHoursTable.endTime })
		.from(serviceProviderWeeklyHoursTable)
		.where(and(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId), eq(serviceProviderWeeklyHoursTable.weekday, providerWeekday(date, timezone))));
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
	const provider = await db.query.serviceProviderTable.findFirst({
		where: and(eq(serviceProviderTable.username, normalized.providerUsername), eq(serviceProviderTable.status, "active"), eq(serviceProviderTable.isPublic, true)),
	});
	if (!provider) throw new BookingError("provider_unavailable", "Provider not found.");

	const mode: ProviderBookingDeliveryMode = provider.bookingDeliveryMode === "wa_redirect"
		? "wa_redirect"
		: provider.bookingDeliveryMode === "both" ? "both" : "platform";
	const whatsappNumber = provider.whatsappNumber?.trim() || provider.supportPhone?.trim() || null;
	if (mode === "wa_redirect") return { mode, whatsappNumber, appointment: null, deliveryStatus: whatsappNumber ? "pending" : "failed", replayed: false };

	return db.transaction(async (transaction) => {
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
			throw new BookingError("slot_unavailable", "That time is outside the provider's availability.");
		}

		const appointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
			columns: { startAt: true, endAt: true, status: true },
		});
		if (hasAppointmentOverlap({ startAt, endAt }, appointments)) throw new BookingError("slot_unavailable", "That time is no longer available.");

		const existingClient = await transaction.query.serviceProviderClientTable.findFirst({
			where: and(eq(serviceProviderClientTable.serviceProviderId, provider.id), eq(serviceProviderClientTable.normalizedPhone, normalized.normalizedPhone)),
		});
		if (existingClient?.status === "blocked") throw new BookingError("validation", "This phone number cannot request an appointment with this provider.");
		const client = existingClient
			? (await transaction.update(serviceProviderClientTable).set({ name: normalized.name, email: normalized.email || existingClient.email, phone: normalized.phone, status: "active" }).where(eq(serviceProviderClientTable.id, existingClient.id)).returning())[0]
			: (await transaction.insert(serviceProviderClientTable).values({ serviceProviderId: provider.id, name: normalized.name, email: normalized.email || null, phone: normalized.phone, normalizedPhone: normalized.normalizedPhone, status: "active" }).returning())[0];
		if (!client) throw new BookingError("persistence", "Unable to create the client record.");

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
