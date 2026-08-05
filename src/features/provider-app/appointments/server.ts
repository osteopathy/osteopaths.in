import { and, asc, eq, gte, lt } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderAppointmentTable, serviceProviderClientTable, serviceProviderOfferingTable, serviceProviderTable } from "#/db/schema";
import {
	BookingPolicyError,
	bookingPolicyFromProvider,
	bookingPolicyMessage,
	bookingPolicyViolation,
	isWithinAvailability,
} from "#/features/osteopathy/booking-domain";
import { availabilityIntervals } from "#/features/osteopathy/public-booking.server";
import { requireOsteopathyProvider } from "../provider-access.server";
import { findClientByPhone, normalizeClientPhone } from "../clients/server";

export type AppointmentRecord = typeof import("#/db/schema").serviceProviderAppointmentTable.$inferSelect;

export type AppointmentStatus = AppointmentRecord["status"];

export type AppointmentListFilters = {
	from?: string;
	to?: string;
	status?: AppointmentStatus;
};

export type CreateAppointmentInput = {
	name: string;
	email?: string;
	phone: string;
	startAt: string;
	endAt: string;
	offeringId?: string;
	notes?: string;
};

export type AppointmentTransitionInput = {
	appointmentId: string;
	status: "confirmed" | "rejected" | "cancelled" | "completed" | "no-show";
	reason?: string;
};

export type RescheduleAppointmentInput = {
	appointmentId: string;
	startAt: string;
	endAt: string;
};

function dateBoundary(value: string | undefined, endOfDay = false) {
	if (!value) return undefined;
	const timestamp = Date.parse(`${value}T00:00:00.000Z`);
	if (!Number.isFinite(timestamp)) {
		throw new Error("Appointment dates must use YYYY-MM-DD format.");
	}
	return endOfDay ? timestamp + 24 * 60 * 60 * 1000 : timestamp;
}

export async function listAppointments(headers: Headers, filters: AppointmentListFilters = {}) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const [{ db }, { serviceProviderAppointmentTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const whereClauses = [eq(serviceProviderAppointmentTable.serviceProviderId, providerId)];
	const from = dateBoundary(filters.from);
	const to = dateBoundary(filters.to, true);
	if (from !== undefined && to !== undefined && from >= to) {
		throw new Error("The appointment start date must be before the end date.");
	}

	if (from !== undefined) whereClauses.push(gte(serviceProviderAppointmentTable.startAt, new Date(from)));
	if (to !== undefined) whereClauses.push(lt(serviceProviderAppointmentTable.startAt, new Date(to)));
	if (filters.status) whereClauses.push(eq(serviceProviderAppointmentTable.status, filters.status));

	return db.query.serviceProviderAppointmentTable.findMany({
		where: and(...whereClauses),
		orderBy: [asc(serviceProviderAppointmentTable.startAt)],
	});
}

function appointmentTimestamp(value: string, label: string) {
	const timestamp = Date.parse(value);
	if (!Number.isFinite(timestamp)) throw new Error(`${label} must be a valid date and time.`);
	return new Date(timestamp);
}

export async function findAppointmentClient(headers: Headers, phone: string) {
	return findClientByPhone(headers, phone);
}

export async function createAppointment(headers: Headers, input: CreateAppointmentInput) {
	const { userId, providerId } = await requireOsteopathyProvider(headers);
	const name = input.name?.trim();
	const phone = input.phone?.trim();
	if (!name) throw new Error("Patient name is required.");
	if (!phone) throw new Error("Patient phone is required.");

	const startAt = appointmentTimestamp(input.startAt, "Appointment start");
	const endAt = appointmentTimestamp(input.endAt, "Appointment end");
	if (startAt >= endAt) throw new Error("Appointment end must be after the start.");

	let offeringId = input.offeringId?.trim() || null;
	if (!input.endAt) throw new Error("Appointment end is required.");
	const normalizedPhone = normalizeClientPhone(phone);

	// libsql's default write transaction is BEGIN IMMEDIATE, so acquire the
	// write serialization boundary before reading availability or reservations.
	return db.transaction(async (transaction) => {
		const provider = await transaction.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
		if (!provider) throw new Error("Provider not found.");
		if (offeringId) {
			const offering = await transaction.query.serviceProviderOfferingTable.findFirst({
				where: and(eq(serviceProviderOfferingTable.id, offeringId), eq(serviceProviderOfferingTable.serviceProviderId, providerId)),
			});
			if (!offering) throw new Error("Offering not found.");
		}
		const localDateParts = new Intl.DateTimeFormat("en-US", { timeZone: provider.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(startAt);
		const localDateValues = Object.fromEntries(localDateParts.map((part) => [part.type, part.value]));
		const localDate = `${localDateValues.year}-${localDateValues.month}-${localDateValues.day}`;
		const intervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone);
		if (!isWithinAvailability(startAt, endAt, intervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}
		const existingAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { startAt: true, endAt: true, status: true },
		});
		const policyViolation = bookingPolicyViolation(
			{ startAt, endAt },
			existingAppointments,
			bookingPolicyFromProvider(provider),
			provider.timezone,
		);
		if (policyViolation) {
			throw new BookingPolicyError(policyViolation, bookingPolicyMessage(policyViolation));
		}

		const existingClient = await transaction.query.serviceProviderClientTable.findFirst({
			where: and(
				eq(serviceProviderClientTable.serviceProviderId, providerId),
				eq(serviceProviderClientTable.normalizedPhone, normalizedPhone),
			),
		});
		if (existingClient?.status === "blocked") {
			throw new Error("This client is blocked and cannot receive an appointment.");
		}

		const linkedClient = existingClient
			? (await transaction.update(serviceProviderClientTable).set({
				name,
				email: input.email?.trim() || existingClient.email,
				phone,
				status: "active",
			}).where(eq(serviceProviderClientTable.id, existingClient.id)).returning())[0]
			: (await transaction.insert(serviceProviderClientTable).values({
				serviceProviderId: providerId,
				name,
				email: input.email?.trim() || null,
				phone,
				normalizedPhone,
				status: "active",
			}).returning())[0];
		if (!linkedClient) throw new Error("Unable to create or update client.");

		// Recheck availability and policy after all reads/mutations and immediately
		// before the appointment insert.
		const finalIntervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone);
		if (!isWithinAvailability(startAt, endAt, finalIntervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}
		const finalAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { startAt: true, endAt: true, status: true },
		});
		const finalPolicyViolation = bookingPolicyViolation(
			{ startAt, endAt },
			finalAppointments,
			bookingPolicyFromProvider(provider),
			provider.timezone,
		);
		if (finalPolicyViolation) {
			throw new BookingPolicyError(finalPolicyViolation, bookingPolicyMessage(finalPolicyViolation));
		}

		const [created] = await transaction.insert(serviceProviderAppointmentTable).values({
			userId,
			serviceProviderId: providerId,
			offeringId,
			clientId: linkedClient.id,
			patientName: name,
			patientEmail: input.email?.trim() || "",
			patientPhone: phone,
			notes: input.notes?.trim() || null,
			source: "provider_offline",
			createdByRole: "provider",
			status: "confirmed",
			startAt,
			endAt,
		}).returning();

		if (!created) throw new Error("Unable to create appointment.");
		return created;
	});
}

const allowedTransitions: Record<AppointmentRecord["status"], AppointmentTransitionInput["status"][]> = {
	requested: ["confirmed", "rejected", "cancelled"],
	pending: ["confirmed", "rejected", "cancelled"],
	accepted: ["confirmed", "cancelled"],
	confirmed: ["cancelled", "completed", "no-show"],
	rejected: [],
	withdrawn: [],
	cancelled: [],
	completed: [],
	"no-show": [],
};

export async function transitionAppointment(headers: Headers, input: AppointmentTransitionInput) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const appointmentId = input.appointmentId?.trim();
	if (!appointmentId) throw new Error("Appointment id is required.");

	const appointment = await db.query.serviceProviderAppointmentTable.findFirst({
		where: and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)),
	});
	if (!appointment) throw new Error("Appointment not found.");
	if (!allowedTransitions[appointment.status].includes(input.status)) {
		throw new Error(`Cannot change ${appointment.status} appointment to ${input.status}.`);
	}

	const [updated] = await db
		.update(serviceProviderAppointmentTable)
		.set({ status: input.status, statusReason: input.reason?.trim() || null })
		.where(and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)))
		.returning();
	if (!updated) throw new Error("Unable to update appointment.");
	return updated;
}

export async function rescheduleAppointment(headers: Headers, input: RescheduleAppointmentInput) {
	const { providerId } = await requireOsteopathyProvider(headers);
	const appointmentId = input.appointmentId?.trim();
	if (!appointmentId) throw new Error("Appointment id is required.");

	const startAt = appointmentTimestamp(input.startAt, "Appointment start");
	const endAt = appointmentTimestamp(input.endAt, "Appointment end");
	if (startAt >= endAt) throw new Error("Appointment end must be after the start.");

	// libsql's default write transaction is BEGIN IMMEDIATE; begin it before
	// reading the appointment, availability, or provider reservations.
	return db.transaction(async (transaction) => {
		const provider = await transaction.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
		if (!provider) throw new Error("Provider not found.");
		const appointment = await transaction.query.serviceProviderAppointmentTable.findFirst({
			where: and(
				eq(serviceProviderAppointmentTable.id, appointmentId),
				eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			),
		});
		if (!appointment) throw new Error("Appointment not found.");
		if (!["requested", "pending", "accepted", "confirmed"].includes(appointment.status)) {
			throw new Error(`Cannot reschedule ${appointment.status} appointment.`);
		}

		const localDateParts = new Intl.DateTimeFormat("en-US", {
			timeZone: provider.timezone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).formatToParts(startAt);
		const localDateValues = Object.fromEntries(localDateParts.map((part) => [part.type, part.value]));
		const localDate = `${localDateValues.year}-${localDateValues.month}-${localDateValues.day}`;
		const intervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone);
		if (!isWithinAvailability(startAt, endAt, intervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}

		const existingAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { id: true, startAt: true, endAt: true, status: true },
		});
		const policyViolation = bookingPolicyViolation(
			{ startAt, endAt },
			existingAppointments.filter((candidate) => candidate.id !== appointmentId),
			bookingPolicyFromProvider(provider),
			provider.timezone,
		);
		if (policyViolation) {
			throw new BookingPolicyError(policyViolation, bookingPolicyMessage(policyViolation));
		}

		// Recheck the complete policy immediately before the update while this
		// provider's write transaction still owns the serialization boundary.
		const finalIntervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone);
		if (!isWithinAvailability(startAt, endAt, finalIntervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}
		const finalAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { id: true, startAt: true, endAt: true, status: true },
		});
		const finalPolicyViolation = bookingPolicyViolation(
			{ startAt, endAt },
			finalAppointments.filter((candidate) => candidate.id !== appointmentId),
			bookingPolicyFromProvider(provider),
			provider.timezone,
		);
		if (finalPolicyViolation) {
			throw new BookingPolicyError(finalPolicyViolation, bookingPolicyMessage(finalPolicyViolation));
		}

		const [updated] = await transaction
			.update(serviceProviderAppointmentTable)
			.set({ startAt, endAt })
			.where(and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)))
			.returning();
		if (!updated) throw new Error("Unable to reschedule appointment.");
		return updated;
	});
}
