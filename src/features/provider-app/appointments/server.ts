import { and, asc, desc, eq, gte, lt, notInArray } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderAppointmentTable,
	serviceProviderAppointmentImpactAlertTable,
	serviceProviderClientTable,
	serviceProviderLocationOfferingTable,
	serviceProviderOfferingTable,
	serviceProviderPracticeLocationTable,
	serviceProviderTable,
	serviceProviderWeeklyHoursTable,
	serviceProviderDateWiseScheduleTable,
} from "#/db/schema";
import {
	BookingPolicyError,
	bookingPolicyFromProvider,
	bookingPolicyMessage,
	bookingPolicyViolation,
	isWithinAvailability,
} from "#/features/osteopathy/booking-domain";
import { withBusyElsewhere } from "#/features/osteopathy/person-busy.server";
import { recordAppointmentEvent } from "./events.server";
import { listAvailableStartTimes } from "./available-times";
import { datesPageWindow, listAvailableDates, withCurrentSlot, type AppointmentDateOption } from "./appointment-dates";
import { appointmentListRange, defaultAppointmentRange, INACTIVE_STATUSES } from "./appointment-list";
import { parseAppointmentTime } from "./appointment-time";
import { resolveAppointmentEnd } from "./offering-selection";
import { calendarDateInZone } from "#/features/osteopathy/calendar-date";
import { resolveAvailabilityLocationId } from "#/features/osteopathy/availability-location";
import { availabilityIntervals } from "#/features/osteopathy/public-booking.server";
import { requireOsteopathyProvider } from "../provider-access.server";
import { findClientByPhone, normalizeClientPhone } from "../clients/server";
import { isPaymentCollectionAvailable, resolvePaymentTiming, getRefundDecision } from "#/features/osteopathy/payment-domain";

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
	durationMinutes?: number;
	offeringId?: string;
	locationId?: string;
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
	durationMinutes?: number;
	offeringId?: string;
	locationId?: string;
};

export type AppointmentEditorOptions = {
	locationMode: "single" | "multiple";
	timezone: string;
	locations: Array<{ id: string; name: string }>;
	offerings: Array<{ id: string; name: string; durationMinutes: number; locationIds: string[] }>;
};

export async function listAppointments(headers: Headers, serviceSlug: string, filters: AppointmentListFilters = {}) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderAppointmentTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);

	const whereClauses = [eq(serviceProviderAppointmentTable.serviceProviderId, providerId)];
	// Days are the provider's days, in the provider's own time zone.
	const { from, to } = appointmentListRange(filters, await getProviderTimezone(providerId));

	if (from) whereClauses.push(gte(serviceProviderAppointmentTable.startAt, from));
	if (to) whereClauses.push(lt(serviceProviderAppointmentTable.startAt, to));
	if (filters.status) whereClauses.push(eq(serviceProviderAppointmentTable.status, filters.status));

	return db.query.serviceProviderAppointmentTable.findMany({
		where: and(...whereClauses),
		orderBy: [asc(serviceProviderAppointmentTable.startAt)],
	});
}

/** The range the Appointments filter opens with: today through the last day a client has booked. */
export async function getAppointmentDefaultRange(headers: Headers, serviceSlug: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [{ db }, { serviceProviderAppointmentTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
	]);
	const timezone = await getProviderTimezone(providerId);
	const { from } = appointmentListRange({}, timezone);
	const last = await db.query.serviceProviderAppointmentTable.findFirst({
		where: and(
			eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			from ? gte(serviceProviderAppointmentTable.startAt, from) : undefined,
			notInArray(serviceProviderAppointmentTable.status, [...INACTIVE_STATUSES]),
		),
		orderBy: [desc(serviceProviderAppointmentTable.startAt)],
		columns: { startAt: true },
	});
	return defaultAppointmentRange(last?.startAt, timezone);
}

export async function findAppointmentClient(headers: Headers, serviceSlug: string, phone: string) {
	return findClientByPhone(headers, serviceSlug, phone);
}

export async function getAppointmentEditorOptions(headers: Headers, serviceSlug: string, appointmentId?: string): Promise<AppointmentEditorOptions> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const provider = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.id, providerId),
		columns: { appointmentLocationMode: true, timezone: true },
	});
	if (!provider) throw new Error("Provider not found.");
	const [locations, offerings, availability, appointment, primaryLocation] = await Promise.all([
		db.select({ id: serviceProviderPracticeLocationTable.id, name: serviceProviderPracticeLocationTable.name })
			.from(serviceProviderPracticeLocationTable)
			.where(and(eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId), eq(serviceProviderPracticeLocationTable.isActive, true))),
		db.select({
			id: serviceProviderOfferingTable.id,
			name: serviceProviderOfferingTable.name,
			durationMinutes: serviceProviderOfferingTable.durationMinutes,
		}).from(serviceProviderOfferingTable).where(eq(serviceProviderOfferingTable.serviceProviderId, providerId)),
		db.select({
			offeringId: serviceProviderLocationOfferingTable.offeringId,
			locationId: serviceProviderLocationOfferingTable.locationId,
		}).from(serviceProviderLocationOfferingTable)
			.innerJoin(serviceProviderPracticeLocationTable, eq(serviceProviderPracticeLocationTable.id, serviceProviderLocationOfferingTable.locationId))
			.where(and(
				eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
				eq(serviceProviderPracticeLocationTable.isActive, true),
			)),
		appointmentId
			? db.query.serviceProviderAppointmentTable.findFirst({
				where: and(
					eq(serviceProviderAppointmentTable.id, appointmentId),
					eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
				),
				columns: { offeringId: true },
			})
			: Promise.resolve(undefined),
		provider.appointmentLocationMode === "single"
			? db.query.serviceProviderPracticeLocationTable.findFirst({
				where: and(
					eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
					eq(serviceProviderPracticeLocationTable.isPrimary, true),
					eq(serviceProviderPracticeLocationTable.isActive, true),
				),
				columns: { id: true },
			})
			: Promise.resolve(undefined),
	]);
	if (appointmentId && !appointment) throw new Error("Appointment not found.");
	return {
		locationMode: provider.appointmentLocationMode,
		timezone: provider.timezone,
		locations,
		offerings: offerings.filter((offering) =>
			availability.some((row) =>
				row.offeringId === offering.id
				&& (provider.appointmentLocationMode === "multiple" || row.locationId === primaryLocation?.id),
			),
		).map((offering) => ({
			...offering,
			locationIds: availability.filter((row) => row.offeringId === offering.id).map((row) => row.locationId),
		})),
	};
}

export async function listAppointmentImpactAlerts(headers: Headers, serviceSlug: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	return db.query.serviceProviderAppointmentImpactAlertTable.findMany({
		where: eq(serviceProviderAppointmentImpactAlertTable.serviceProviderId, providerId),
		orderBy: [asc(serviceProviderAppointmentImpactAlertTable.createdAt)],
	});
}

export async function recalculateOfferingAppointmentDurations(
	transaction: Pick<typeof db, "query" | "update" | "insert" | "select">,
	provider: typeof serviceProviderTable.$inferSelect,
	offering: typeof serviceProviderOfferingTable.$inferSelect,
) {
	const appointments = await transaction.query.serviceProviderAppointmentTable.findMany({
		where: and(
			eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
			eq(serviceProviderAppointmentTable.offeringId, offering.id),
		),
	});
	const activeAppointments = appointments.filter((appointment) =>
		["requested", "pending", "accepted", "confirmed"].includes(appointment.status),
	);
	if (!activeAppointments.length) return;
	for (const appointment of activeAppointments) {
		await transaction.update(serviceProviderAppointmentTable)
			.set({ endAt: new Date(appointment.startAt.getTime() + offering.durationMinutes * 60_000) })
			.where(eq(serviceProviderAppointmentTable.id, appointment.id));
	}
	const currentAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
		where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
	});
	const activeCurrent = currentAppointments.filter((appointment) =>
		["requested", "pending", "accepted", "confirmed"].includes(appointment.status),
	);
	let hasConflicts = false;
	for (const appointment of activeCurrent.filter((candidate) => candidate.offeringId === offering.id)) {
		if (!appointment.locationId) {
			hasConflicts = true;
			continue;
		}
		const parts = new Intl.DateTimeFormat("en-US", {
			timeZone: provider.timezone, year: "numeric", month: "2-digit", day: "2-digit",
		}).formatToParts(appointment.startAt);
		const date = Object.fromEntries(parts.map((part) => [part.type, part.value]));
		const intervals = await availabilityIntervals(
			transaction,
			provider.id,
			`${date.year}-${date.month}-${date.day}`,
			provider.timezone,
			appointment.locationId,
			provider.appointmentLocationMode,
		);
		const hasAvailabilityConflict = !isWithinAvailability(
			appointment.startAt,
			appointment.endAt,
			intervals,
			provider.timezone,
			provider.bufferBeforeMinutes,
			provider.bufferAfterMinutes,
		);
		const hasOverlap = activeCurrent.some((candidate) =>
			candidate.id !== appointment.id
			&& candidate.startAt < appointment.endAt
			&& candidate.endAt > appointment.startAt,
		);
		hasConflicts ||= hasAvailabilityConflict || hasOverlap;
	}
	await transaction.insert(serviceProviderAppointmentImpactAlertTable).values({
		serviceProviderId: provider.id,
		source: "offering",
		message: `Offering duration changed for ${activeAppointments.length} active appointment${activeAppointments.length === 1 ? "" : "s"}${hasConflicts ? "; one or more now conflict with availability or another appointment." : "."}`,
		appointmentIds: activeAppointments.map((appointment) => appointment.id),
		hasConflicts,
	});
}

async function resolveAppointmentSelection(
	transaction: Pick<typeof db, "query">,
	providerId: string,
	locationMode: "single" | "multiple",
	input: { locationId?: string; offeringId?: string },
	fallbackLocationId?: string | null,
	fallbackOfferingId?: string | null,
) {
	const submittedLocationId = input.locationId?.trim();
	const submittedOfferingId = input.offeringId?.trim();
	const primaryLocation = await transaction.query.serviceProviderPracticeLocationTable.findFirst({
		where: and(
			eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
			eq(serviceProviderPracticeLocationTable.isPrimary, true),
			eq(serviceProviderPracticeLocationTable.isActive, true),
		),
	});
	const locationId = resolveAvailabilityLocationId(
		locationMode,
		primaryLocation?.id,
		submittedLocationId,
		fallbackLocationId,
	);
	const offeringId = submittedOfferingId || fallbackOfferingId || undefined;

	if (!offeringId) throw new Error("An Offering is required.");
	if (locationMode === "multiple" && !locationId) throw new Error("A Practice location is required in Multiple location mode.");
	if (!locationId) throw new Error("A Practice location is required.");
	const location = await transaction.query.serviceProviderPracticeLocationTable.findFirst({
		where: and(
			eq(serviceProviderPracticeLocationTable.id, locationId),
			eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
			eq(serviceProviderPracticeLocationTable.isActive, true),
		),
	});
	if (!location) throw new Error("Practice location is not available.");

	let offering: typeof serviceProviderOfferingTable.$inferSelect | undefined;
	if (offeringId) {
		offering = await transaction.query.serviceProviderOfferingTable.findFirst({
			where: and(eq(serviceProviderOfferingTable.id, offeringId), eq(serviceProviderOfferingTable.serviceProviderId, providerId)),
		});
		if (!offering) throw new Error("Offering not found.");
		const enabled = await transaction.query.serviceProviderLocationOfferingTable.findFirst({
			where: and(
				eq(serviceProviderLocationOfferingTable.locationId, location.id),
				eq(serviceProviderLocationOfferingTable.offeringId, offering.id),
			),
		});
		if (!enabled) {
			throw new Error("This Offering is not enabled at the selected Practice location.");
		}
	}
	return { location, offering, offeringId: offering?.id ?? null };
}

export async function createAppointment(headers: Headers, serviceSlug: string, input: CreateAppointmentInput) {
	const { userId, providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const name = input.name?.trim();
	const phone = input.phone?.trim();
	if (!name) throw new Error("Patient name is required.");
	if (!phone) throw new Error("Patient phone is required.");


	const normalizedPhone = normalizeClientPhone(phone);

	// libsql's default write transaction is BEGIN IMMEDIATE, so acquire the
	// write serialization boundary before reading availability or reservations.
	return db.transaction(async (transaction) => {
		const provider = await transaction.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
		if (!provider) throw new Error("Provider not found.");
		const startAt = parseAppointmentTime(input.startAt, "Appointment start", provider.timezone);
		const selection = await resolveAppointmentSelection(
			transaction,
			providerId,
			provider.appointmentLocationMode,
			input,
		);
		const offeringId = selection.offeringId;
		const calculatedEndAt = resolveAppointmentEnd(startAt, input.durationMinutes, selection.offering);
		const localDateParts = new Intl.DateTimeFormat("en-US", { timeZone: provider.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(startAt);
		const localDateValues = Object.fromEntries(localDateParts.map((part) => [part.type, part.value]));
		const localDate = `${localDateValues.year}-${localDateValues.month}-${localDateValues.day}`;
		const intervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone, selection.location.id, provider.appointmentLocationMode);
		if (!isWithinAvailability(startAt, calculatedEndAt, intervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}
		const existingAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { startAt: true, endAt: true, status: true },
		});
		const policyViolation = bookingPolicyViolation(
			{ startAt, endAt: calculatedEndAt },
			existingAppointments,
			await withBusyElsewhere(transaction, provider, bookingPolicyFromProvider(provider)),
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
		const finalIntervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone, selection.location.id, provider.appointmentLocationMode);
		if (!isWithinAvailability(startAt, calculatedEndAt, finalIntervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}
		const finalAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { startAt: true, endAt: true, status: true },
		});
		const finalPolicyViolation = bookingPolicyViolation(
			{ startAt, endAt: calculatedEndAt },
			finalAppointments,
			await withBusyElsewhere(transaction, provider, bookingPolicyFromProvider(provider)),
			provider.timezone,
		);
		if (finalPolicyViolation) {
			throw new BookingPolicyError(finalPolicyViolation, bookingPolicyMessage(finalPolicyViolation));
		}

		const [created] = await transaction.insert(serviceProviderAppointmentTable).values({
			userId,
			serviceProviderId: providerId,
			offeringId,
			locationId: selection.location.id,
			clientId: linkedClient.id,
			patientName: name,
			patientEmail: input.email?.trim() || "",
			patientPhone: phone,
			notes: input.notes?.trim() || null,
			source: "provider_offline",
			createdByRole: "provider",
			status: "confirmed",
			paymentStatus: isPaymentCollectionAvailable(provider.paymentSettings, provider.isPaymentCollectionEnabled) ? "pending" : "not_required",
			paymentTiming: resolvePaymentTiming(provider.paymentSettings.defaultTiming, selection.offering?.paymentTiming ?? null),
			startAt,
			endAt: calculatedEndAt,
		}).returning();

		if (!created) throw new Error("Unable to create appointment.");
		await recordAppointmentEvent(transaction, {
			serviceProviderId: providerId,
			appointmentId: created.id,
			type: "created",
			patientName: created.patientName,
			toStatus: created.status,
			toStartAt: created.startAt,
		});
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

export async function transitionAppointment(headers: Headers, serviceSlug: string, input: AppointmentTransitionInput) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const appointmentId = input.appointmentId?.trim();
	if (!appointmentId) throw new Error("Appointment id is required.");

	const appointment = await db.query.serviceProviderAppointmentTable.findFirst({
		where: and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)),
	});
	if (!appointment) throw new Error("Appointment not found.");
	if (!allowedTransitions[appointment.status].includes(input.status)) {
		throw new Error(`Cannot change ${appointment.status} appointment to ${input.status}.`);
	}

	const snapshotUpdate = await terminalSnapshotUpdate(appointment, input.status, input.reason);
	const updated = await db.transaction(async (transaction) => {
		const [row] = await transaction
			.update(serviceProviderAppointmentTable)
			.set(snapshotUpdate)
			.where(and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)))
			.returning();
		if (!row) throw new Error("Unable to update appointment.");
		await recordAppointmentEvent(transaction, {
			serviceProviderId: providerId,
			appointmentId,
			type: "status_changed",
			patientName: appointment.patientName,
			fromStatus: appointment.status,
			toStatus: input.status,
			reason: input.reason,
		});
		return row;
	});

	// Process refund for cancellations and no-shows
	if (input.status === "cancelled" || input.status === "no-show") {
		await processRefundForTransition(providerId, appointment, input.status, input.reason);
	}

	return updated;
}

async function processRefundForTransition(
	providerId: string,
	appointment: AppointmentRecord,
	targetStatus: AppointmentTransitionInput["status"],
	reason?: string,
) {
	const [{ db: dynDb }, { serviceProviderPaymentTable, serviceProviderPaymentLedgerTable }, { serviceProviderTable }] = await Promise.all([
		import("#/db"),
		import("#/db/schema"),
		import("#/db/schema"),
	]);

	const provider = await dynDb.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
	if (!provider) return;

	const payment = await dynDb.query.serviceProviderPaymentTable.findFirst({
		where: eq(serviceProviderPaymentTable.appointmentId, appointment.id),
	});
	if (!payment || payment.status !== "completed") return;

	const refundReason = targetStatus === "no-show" ? "no_show" : (reason === "provider" ? "provider_cancelled" : "patient_cancelled");
	const decision = getRefundDecision({
		reason: refundReason,
		appointmentAt: appointment.startAt,
		now: new Date(),
		patientCutoffMinutes: provider.paymentSettings.patientCancellationCutoffMinutes,
		noShowRefund: provider.paymentSettings.noShowRefund,
	});

	if (decision === "none") return;

	const refundAmount = payment.amount - payment.discountAmount;
	await dynDb.transaction(async (tx) => {
		await tx.update(serviceProviderPaymentTable)
			.set({ status: "refunded" })
			.where(eq(serviceProviderPaymentTable.id, payment.id));
		await tx.insert(serviceProviderPaymentLedgerTable).values({
			serviceProviderId: providerId,
			paymentId: payment.id,
			type: "refund",
			amount: refundAmount,
			currency: payment.currency,
			metadata: { reason: refundReason, appointmentId: appointment.id },
		});
	});
}

async function terminalSnapshotUpdate(
	appointment: AppointmentRecord,
	status: AppointmentTransitionInput["status"],
	reason?: string,
) {
	const update = { status, statusReason: reason?.trim() || null };
	if (status === "confirmed") return update;
	const [location, offering] = await Promise.all([
		appointment.locationId
			? db.query.serviceProviderPracticeLocationTable.findFirst({ where: eq(serviceProviderPracticeLocationTable.id, appointment.locationId) })
			: undefined,
		appointment.offeringId
			? db.query.serviceProviderOfferingTable.findFirst({ where: eq(serviceProviderOfferingTable.id, appointment.offeringId) })
			: undefined,
	]);
	return {
		...update,
		locationSnapshot: location ? {
			id: location.id,
			name: location.name,
			street: location.street,
			city: location.city,
			state: location.state,
			postalCode: location.postalCode,
			country: location.country,
			supportPhone: location.supportPhone,
			googleMapLink: location.googleMapLink,
		} : appointment.locationSnapshot,
		offeringSnapshot: offering ? {
			id: offering.id,
			name: offering.name,
			description: offering.description,
			durationMinutes: offering.durationMinutes,
			price: offering.price,
			isPriceSharedByProvider: offering.isPriceSharedByProvider,
			currency: offering.currency,
		} : appointment.offeringSnapshot,
	};
}

export async function rescheduleAppointment(headers: Headers, serviceSlug: string, input: RescheduleAppointmentInput) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const appointmentId = input.appointmentId?.trim();
	if (!appointmentId) throw new Error("Appointment id is required.");


	// libsql's default write transaction is BEGIN IMMEDIATE; begin it before
	// reading the appointment, availability, or provider reservations.
	return db.transaction(async (transaction) => {
		const provider = await transaction.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
		if (!provider) throw new Error("Provider not found.");
		const startAt = parseAppointmentTime(input.startAt, "Appointment start", provider.timezone);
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
		const selection = await resolveAppointmentSelection(
			transaction,
			providerId,
			provider.appointmentLocationMode,
			input,
			appointment.locationId,
			appointment.offeringId,
		);
		const calculatedEndAt = resolveAppointmentEnd(startAt, input.durationMinutes, selection.offering);

		const localDateParts = new Intl.DateTimeFormat("en-US", {
			timeZone: provider.timezone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).formatToParts(startAt);
		const localDateValues = Object.fromEntries(localDateParts.map((part) => [part.type, part.value]));
		const localDate = `${localDateValues.year}-${localDateValues.month}-${localDateValues.day}`;
		const intervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone, selection.location.id, provider.appointmentLocationMode);
		if (!isWithinAvailability(startAt, calculatedEndAt, intervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}

		const existingAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { id: true, startAt: true, endAt: true, status: true },
		});
		const policyViolation = bookingPolicyViolation(
			{ startAt, endAt: calculatedEndAt },
			existingAppointments.filter((candidate) => candidate.id !== appointmentId),
			await withBusyElsewhere(transaction, provider, bookingPolicyFromProvider(provider)),
			provider.timezone,
		);
		if (policyViolation) {
			throw new BookingPolicyError(policyViolation, bookingPolicyMessage(policyViolation));
		}

		// Recheck the complete policy immediately before the update while this
		// provider's write transaction still owns the serialization boundary.
		const finalIntervals = await availabilityIntervals(transaction, providerId, localDate, provider.timezone, selection.location.id, provider.appointmentLocationMode);
		if (!isWithinAvailability(startAt, calculatedEndAt, finalIntervals, provider.timezone, provider.bufferBeforeMinutes, provider.bufferAfterMinutes)) {
			throw new BookingPolicyError("outside_availability", bookingPolicyMessage("outside_availability"));
		}
		const finalAppointments = await transaction.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { id: true, startAt: true, endAt: true, status: true },
		});
		const finalPolicyViolation = bookingPolicyViolation(
			{ startAt, endAt: calculatedEndAt },
			finalAppointments.filter((candidate) => candidate.id !== appointmentId),
			await withBusyElsewhere(transaction, provider, bookingPolicyFromProvider(provider)),
			provider.timezone,
		);
		if (finalPolicyViolation) {
			throw new BookingPolicyError(finalPolicyViolation, bookingPolicyMessage(finalPolicyViolation));
		}

		const [updated] = await transaction
			.update(serviceProviderAppointmentTable)
			.set({
				startAt,
				endAt: calculatedEndAt,
				locationId: selection.location.id,
				offeringId: selection.offeringId,
			})
			.where(and(eq(serviceProviderAppointmentTable.id, appointmentId), eq(serviceProviderAppointmentTable.serviceProviderId, providerId)))
			.returning();
		if (!updated) throw new Error("Unable to reschedule appointment.");
		await recordAppointmentEvent(transaction, {
			serviceProviderId: providerId,
			appointmentId,
			type: "rescheduled",
			patientName: updated.patientName,
			fromStartAt: appointment.startAt,
			toStartAt: updated.startAt,
		});
		return updated;
	});
}

/**
 * The start times open for an Appointment on `date` with the chosen Offering
 * (and Practice location, in Multiple location mode). `appointmentId` is the
 * Appointment being rescheduled, so its own slot is not counted against it.
 */
export async function getAvailableAppointmentTimes(
	headers: Headers,
	serviceSlug: string,
	input: { date: string; offeringId?: string; locationId?: string; appointmentId?: string },
): Promise<string[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !input.offeringId) return [];

	const provider = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
	if (!provider) throw new Error("Provider not found.");
	if (provider.appointmentLocationMode === "multiple" && !input.locationId) return [];

	const selection = await resolveAppointmentSelection(db, providerId, provider.appointmentLocationMode, input);
	if (!selection.offering) return [];

	const [intervals, appointments, policy] = await Promise.all([
		availabilityIntervals(db, providerId, input.date, provider.timezone, selection.location.id, provider.appointmentLocationMode),
		db.query.serviceProviderAppointmentTable.findMany({
			where: eq(serviceProviderAppointmentTable.serviceProviderId, providerId),
			columns: { id: true, startAt: true, endAt: true, status: true },
		}),
		withBusyElsewhere(db, provider, bookingPolicyFromProvider(provider)),
	]);

	return listAvailableStartTimes({
		date: input.date,
		timezone: provider.timezone,
		intervals,
		durationMinutes: selection.offering.durationMinutes,
		bufferBeforeMinutes: provider.bufferBeforeMinutes,
		bufferAfterMinutes: provider.bufferAfterMinutes,
		appointments: appointments.filter((appointment) => appointment.id !== input.appointmentId),
		policy,
	});
}


/**
 * The days an Appointment can be added on, each with its open start times, for
 * an Offering and Practice location. Built from the same hours, notice, buffers
 * and bookings as the public booking page, so a day shows here when it shows there.
 */
export async function getAvailableAppointmentDates(
	headers: Headers,
	serviceSlug: string,
	input: { offeringId?: string; locationId?: string; appointmentId?: string; durationMinutes?: number; pages?: number },
): Promise<{ dates: AppointmentDateOption[]; hasMore: boolean }> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const empty = { dates: [], hasMore: false };
	if (!input.offeringId) return empty;

	const provider = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId) });
	if (!provider) throw new Error("Provider not found.");
	if (provider.appointmentLocationMode === "multiple" && !input.locationId) return empty;

	const selection = await resolveAppointmentSelection(db, providerId, provider.appointmentLocationMode, input);
	if (!selection.offering) return empty;

	// Only bookings near the days offered can clash, so older history is not read.
	const windowStart = new Date(Date.now() - 2 * 24 * 60 * 60_000);
	const [weeklyWindows, dateOverrides, appointments, policy] = await Promise.all([
		db.select({
			weekday: serviceProviderWeeklyHoursTable.weekday,
			locationId: serviceProviderWeeklyHoursTable.locationId,
			start: serviceProviderWeeklyHoursTable.startTime,
			end: serviceProviderWeeklyHoursTable.endTime,
		}).from(serviceProviderWeeklyHoursTable).where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId)),
		db.select({
			date: serviceProviderDateWiseScheduleTable.date,
			locationId: serviceProviderDateWiseScheduleTable.locationId,
			start: serviceProviderDateWiseScheduleTable.startTime,
			end: serviceProviderDateWiseScheduleTable.endTime,
			disabled: serviceProviderDateWiseScheduleTable.disabled,
		}).from(serviceProviderDateWiseScheduleTable).where(eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId)),
		db.query.serviceProviderAppointmentTable.findMany({
			where: and(eq(serviceProviderAppointmentTable.serviceProviderId, providerId), gte(serviceProviderAppointmentTable.startAt, windowStart)),
			columns: { id: true, startAt: true, endAt: true, status: true },
		}),
		withBusyElsewhere(db, provider, bookingPolicyFromProvider(provider)),
	]);

	const { days: requestedDays, hasMore } = datesPageWindow(input.pages, policy.maxAdvanceBookingDays);
	const dates = listAvailableDates({
		timezone: provider.timezone,
		daysAhead: requestedDays - 1,
		locationId: selection.location.id,
		locationMode: provider.appointmentLocationMode,
		weeklyWindows,
		dateOverrides,
		// A length the provider changed on the form decides which times fit, as it does when saving.
		durationMinutes: input.durationMinutes && input.durationMinutes > 0 ? input.durationMinutes : selection.offering.durationMinutes,
		bufferBeforeMinutes: provider.bufferBeforeMinutes,
		bufferAfterMinutes: provider.bufferAfterMinutes,
		appointments: appointments.filter((appointment) => appointment.id !== input.appointmentId),
		policy,
	});

	// When editing, the day and time the appointment already has stay choosable.
	const own = input.appointmentId ? appointments.find((appointment) => appointment.id === input.appointmentId) : undefined;
	if (!own) return { dates, hasMore };
	const time = new Intl.DateTimeFormat("en-GB", { timeZone: provider.timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(own.startAt);
	return { dates: withCurrentSlot(dates, { date: calendarDateInZone(own.startAt, provider.timezone), time }, provider.timezone), hasMore };
}

async function getProviderTimezone(providerId: string) {
	const provider = await db.query.serviceProviderTable.findFirst({ where: eq(serviceProviderTable.id, providerId), columns: { timezone: true } });
	if (!provider) throw new Error("Provider not found.");
	return provider.timezone;
}
