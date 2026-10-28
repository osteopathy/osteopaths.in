import { and, eq, gte, lte, ne } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderAppointmentDeliveryAttemptTable,
	serviceProviderAppointmentTable,
	serviceProviderBookingSubmissionTable,
	serviceProviderClientTable,
	serviceProviderDateWiseScheduleTable,
	serviceProviderLocationOfferingTable,
	serviceProviderOfferingTable,
	serviceProviderPracticeLocationTable,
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
	resolveBookingAvailabilityPage,
	resolveInitialAppointmentStatus,
	resolveProviderLocalDateTime,
} from "./booking-domain";
import { withBusyElsewhere } from "./person-busy.server";
import { recordAppointmentEvent } from "#/features/provider-app/appointments/events.server";
import { isPaymentCollectionAvailable, resolvePaymentTiming } from "./payment-domain";
import { verifyMsg91AccessToken } from "#/lib/server/msg91";
import { PHONE_VERIFICATION_EXPIRED_MESSAGE } from "#/features/otp/verification-messages";
import { sendAppointmentWhatsappNotification, WhatsappSendError, type AppointmentWhatsappDetails } from "#/lib/server/msg91-whatsapp";
import { createPublicPaymentCapability } from "../payments/razorpay-route.server";
import {
	resolveAvailabilityLocationId,
	resolveLocationScheduleIntervals,
	resolveUnambiguousLocationId,
} from "./availability-location";
import type { ProviderBookingDeliveryMode } from "./types";

export type PublicBookingInput = {
	providerUsername: string;
	name: string;
	phone: string;
	email?: string;
	appointmentDate: string;
	startTime: string;
	offeringId?: string;
	locationId?: string;
	notes?: string;
	idempotencyKey: string;
	/** The MSG91 widget's access-token, required (and server-verified) when the provider's bookingVerificationMode is "otp_required". */
	phoneVerificationToken?: string;
};

export type PublicBookingResult = {
	mode: ProviderBookingDeliveryMode;
	whatsappNumber: string | null;
	appointment: typeof serviceProviderAppointmentTable.$inferSelect | null;
	deliveryStatus: "not_applicable" | "pending" | "sent" | "failed";
	paymentCapability: string | null;
	replayed: boolean;
};

export type PublicBookingAvailability = {
	timezone: string;
	dates: Array<{ value: string; label: string; times: string[] }>;
	nextStartDate: string | null;
	locationMode: "single" | "multiple";
	locations: Array<{ id: string; name: string; address: string }>;
	offerings: Array<{ id: string; name: string; durationMinutes: number; price: number; isPriceSharedByProvider: boolean; currency: string }>;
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
	locationId?: string,
	offeringId?: string,
	startDate?: string,
	now = new Date(),
): Promise<PublicBookingAvailability> {
	const provider = await db.query.serviceProviderTable.findFirst({
		where: and(eq(serviceProviderTable.username, providerUsername.trim()), eq(serviceProviderTable.status, "active"), ne(serviceProviderTable.visibilityType, "private")),
	});
	if (!provider) throw new BookingError("provider_unavailable", "Provider not found.");
	const locationMode = provider.appointmentLocationMode;
	const [locations, primaryLocation] = await Promise.all([
		locationMode === "multiple"
			? db
			.select({
				id: serviceProviderPracticeLocationTable.id,
				name: serviceProviderPracticeLocationTable.name,
				street: serviceProviderPracticeLocationTable.street,
				city: serviceProviderPracticeLocationTable.city,
				state: serviceProviderPracticeLocationTable.state,
				postalCode: serviceProviderPracticeLocationTable.postalCode,
				country: serviceProviderPracticeLocationTable.country,
			})
			.from(serviceProviderPracticeLocationTable)
			.where(and(eq(serviceProviderPracticeLocationTable.serviceProviderId, provider.id), eq(serviceProviderPracticeLocationTable.isActive, true)))
			: Promise.resolve([]),
		locationMode === "single"
			? db.query.serviceProviderPracticeLocationTable.findFirst({
				where: and(
					eq(serviceProviderPracticeLocationTable.serviceProviderId, provider.id),
					eq(serviceProviderPracticeLocationTable.isPrimary, true),
					eq(serviceProviderPracticeLocationTable.isActive, true),
				),
				columns: { id: true, name: true, street: true, city: true, state: true, postalCode: true, country: true },
			})
			: Promise.resolve(undefined),
	]);
	const selectedLocation = locationMode === "multiple"
		? locations.find((location) => location.id === locationId)
		: undefined;
	const availabilityLocationId = resolveAvailabilityLocationId(
		locationMode,
		primaryLocation?.id,
		selectedLocation?.id,
	);
	if (locationMode === "multiple" && locationId && !selectedLocation) {
		throw new BookingError("validation", "That Practice location is no longer available. Please choose another location.");
	}
	const offerings = selectedLocation || locationMode === "single"
		? await db
			.select({
				id: serviceProviderOfferingTable.id,
				name: serviceProviderOfferingTable.name,
				durationMinutes: serviceProviderOfferingTable.durationMinutes,
				price: serviceProviderOfferingTable.price,
				isPriceSharedByProvider: serviceProviderOfferingTable.isPriceSharedByProvider,
				currency: serviceProviderOfferingTable.currency,
				paymentTiming: serviceProviderOfferingTable.paymentTiming,
			})
			.from(serviceProviderOfferingTable)
			.innerJoin(serviceProviderLocationOfferingTable, eq(serviceProviderLocationOfferingTable.offeringId, serviceProviderOfferingTable.id))
			.innerJoin(serviceProviderPracticeLocationTable, eq(serviceProviderPracticeLocationTable.id, serviceProviderLocationOfferingTable.locationId))
			.where(and(
				eq(serviceProviderOfferingTable.serviceProviderId, provider.id),
				eq(serviceProviderPracticeLocationTable.isActive, true),
				selectedLocation
					? eq(serviceProviderLocationOfferingTable.locationId, selectedLocation.id)
					: eq(serviceProviderPracticeLocationTable.isPrimary, true),
			))
		: [];
	const selectedOffering = offerings.find((offering) => offering.id === offeringId) ?? offerings[0];
	if (locationMode === "multiple" && !selectedLocation) {
		const bookableLocations = [];
		let soleBookableAvailability: PublicBookingAvailability | undefined;
		for (const location of locations) {
			const availability = await getPublicBookingAvailability(providerUsername, location.id, offeringId, startDate, now);
			let bookableAvailability = availability.dates.length > 0 ? availability : undefined;
			if (!bookableAvailability && !offeringId) {
				for (const candidateOffering of availability.offerings) {
					if (candidateOffering.id === availability.offerings[0]?.id) continue;
					const candidate = await getPublicBookingAvailability(
						providerUsername,
						location.id,
						candidateOffering.id,
						startDate,
						now,
					);
					if (candidate.dates.length > 0) {
						bookableAvailability = candidate;
						break;
					}
				}
			}
			const isBookable = Boolean(bookableAvailability);
			if (isBookable) {
				bookableLocations.push({
					id: location.id,
					name: location.name,
					address: [location.street, location.city, location.state, location.postalCode, location.country].filter(Boolean).join(", "),
				});
				soleBookableAvailability = bookableAvailability;
			}
		}
		const unambiguousLocationId = resolveUnambiguousLocationId(locationMode, locationId, bookableLocations);
		if (unambiguousLocationId && soleBookableAvailability) {
			return { ...soleBookableAvailability, locations: bookableLocations };
		}
		return { timezone: provider.timezone, dates: [], nextStartDate: null, locationMode, locations: bookableLocations, offerings: [] };
	}
	if (offeringId && !selectedOffering) {
		throw new BookingError("validation", "That Offering is no longer available at this Practice location. Please choose another Offering.");
	}
	if (!selectedOffering) {
		return { timezone: provider.timezone, dates: [], nextStartDate: null, locationMode, locations: [], offerings: [] };
	}
	if (!availabilityLocationId) {
		return { timezone: provider.timezone, dates: [], nextStartDate: null, locationMode, locations: [], offerings: [] };
	}
	const duration = selectedOffering.durationMinutes;
	const appointments = await db.query.serviceProviderAppointmentTable.findMany({
		where: eq(serviceProviderAppointmentTable.serviceProviderId, provider.id),
		columns: { startAt: true, endAt: true, status: true },
	});
	const policy = await withBusyElsewhere(db, provider, bookingPolicyFromProvider(provider));
	const firstDate = localDateNow(provider.timezone, now);
	const page = resolveBookingAvailabilityPage(firstDate, policy.maxAdvanceBookingDays, startDate);
	const [weeklyHours, dateWiseSchedules] = await Promise.all([
		db
			.select({
				weekday: serviceProviderWeeklyHoursTable.weekday,
				locationId: serviceProviderWeeklyHoursTable.locationId,
				start: serviceProviderWeeklyHoursTable.startTime,
				end: serviceProviderWeeklyHoursTable.endTime,
			})
			.from(serviceProviderWeeklyHoursTable)
			.where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, provider.id)),
		db
			.select({
				date: serviceProviderDateWiseScheduleTable.date,
				locationId: serviceProviderDateWiseScheduleTable.locationId,
				start: serviceProviderDateWiseScheduleTable.startTime,
				end: serviceProviderDateWiseScheduleTable.endTime,
				disabled: serviceProviderDateWiseScheduleTable.disabled,
			})
			.from(serviceProviderDateWiseScheduleTable)
			.where(and(
				eq(serviceProviderDateWiseScheduleTable.serviceProviderId, provider.id),
				gte(serviceProviderDateWiseScheduleTable.date, page.startDate),
				lte(serviceProviderDateWiseScheduleTable.date, page.endDate),
			)),
	]);
	const overridesByDate = new Map<string, typeof dateWiseSchedules>();
	for (const schedule of dateWiseSchedules) {
		const schedules = overridesByDate.get(schedule.date) ?? [];
		schedules.push(schedule);
		overridesByDate.set(schedule.date, schedules);
	}
	const dates: PublicBookingAvailability["dates"] = [];

	for (let day = 0; day <= page.days; day += 1) {
		const date = addCalendarDays(page.startDate, day);
		const overrides = overridesByDate.get(date);
		const intervals = resolveLocationScheduleIntervals(
			providerWeekday(date, provider.timezone),
			availabilityLocationId,
			weeklyHours.map((interval) => ({
				...interval,
				weekday: normalizeWeekday(String(interval.weekday)),
			})),
			overrides ?? [],
			locationMode,
		);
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
	return {
		timezone: provider.timezone,
		dates,
		nextStartDate: page.nextStartDate,
		locationMode,
		locations: (selectedLocation ?? (locationMode === "single" ? primaryLocation : undefined))
			? [{
				id: (selectedLocation ?? primaryLocation)!.id,
				name: (selectedLocation ?? primaryLocation)!.name,
				address: [(selectedLocation ?? primaryLocation)!.street, (selectedLocation ?? primaryLocation)!.city, (selectedLocation ?? primaryLocation)!.state, (selectedLocation ?? primaryLocation)!.postalCode, (selectedLocation ?? primaryLocation)!.country].filter(Boolean).join(", "),
			}]
			: [],
		offerings,
	};
}

export async function availabilityIntervals(
	transaction: Pick<typeof db, "select" | "query">,
	providerId: string,
	date: string,
	timezone: string,
	locationId: string,
	locationMode: "single" | "multiple",
) {
	const overrides = await transaction
		.select({
			date: serviceProviderDateWiseScheduleTable.date,
			locationId: serviceProviderDateWiseScheduleTable.locationId,
			start: serviceProviderDateWiseScheduleTable.startTime,
			end: serviceProviderDateWiseScheduleTable.endTime,
			disabled: serviceProviderDateWiseScheduleTable.disabled,
		})
		.from(serviceProviderDateWiseScheduleTable)
		.where(and(
			eq(serviceProviderDateWiseScheduleTable.serviceProviderId, providerId),
			eq(serviceProviderDateWiseScheduleTable.date, date),
		));

	const weeklyHours = await transaction
		.select({
			weekday: serviceProviderWeeklyHoursTable.weekday,
			locationId: serviceProviderWeeklyHoursTable.locationId,
			start: serviceProviderWeeklyHoursTable.startTime,
			end: serviceProviderWeeklyHoursTable.endTime,
		})
		.from(serviceProviderWeeklyHoursTable)
		.where(eq(serviceProviderWeeklyHoursTable.serviceProviderId, providerId));

	const weekday = providerWeekday(date, timezone);
	return resolveLocationScheduleIntervals(
		weekday,
		locationId,
		weeklyHours.map((interval) => ({ ...interval, weekday: normalizeWeekday(String(interval.weekday)) })),
		overrides,
		locationMode,
	);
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

	// OTP verification is an external network call to MSG91, so it must happen
	// *before* the write transaction opens - not inside it, which would hold the
	// BEGIN IMMEDIATE write lock for the duration of that round-trip.
	const verificationCheck = await db.query.serviceProviderTable.findFirst({
		where: and(eq(serviceProviderTable.username, normalized.providerUsername), eq(serviceProviderTable.status, "active"), ne(serviceProviderTable.visibilityType, "private")),
		columns: { bookingVerificationMode: true },
	});
	let otpVerifiedPreTransaction = false;
	if (verificationCheck?.bookingVerificationMode === "otp_required") {
		const token = input.phoneVerificationToken?.trim();
		if (!token) throw new BookingError("validation", "Please verify your phone number with the OTP sent to it before booking.");
		let verified: Awaited<ReturnType<typeof verifyMsg91AccessToken>>;
		try {
			verified = await verifyMsg91AccessToken(token);
		} catch (error) {
			// A misconfigured key is ours to fix; anything else is MSG91 refusing a token that expired or was already used.
			if (error instanceof Error && /not configured/i.test(error.message)) throw error;
			console.error("[booking] MSG91 would not verify the phone access-token:", error instanceof Error ? error.message : error);
			throw new BookingError("validation", PHONE_VERIFICATION_EXPIRED_MESSAGE);
		}
		if (normalizeBookingPhone(verified.phone) !== normalized.normalizedPhone) {
			throw new BookingError("validation", "The verified phone number does not match the phone number on this booking.");
		}
		otpVerifiedPreTransaction = true;
	}

	// Filled inside the transaction, acted on only after it commits. An array
	// (not a `let`) so TypeScript doesn't narrow it to `null` across the callback.
	const whatsappJobs: WhatsappNotificationJob[] = [];

	// libsql's default write transaction is BEGIN IMMEDIATE. Starting it before
	// reading the provider and reservations serializes the whole booking critical
	// section against other appointment writers.
	const result: PublicBookingResult = await db.transaction(async (transaction) => {
		const provider = await transaction.query.serviceProviderTable.findFirst({
			where: and(eq(serviceProviderTable.username, normalized.providerUsername), eq(serviceProviderTable.status, "active"), ne(serviceProviderTable.visibilityType, "private")),
		});
		if (!provider) throw new BookingError("provider_unavailable", "Provider not found.");
		// Defense in depth: the provider's mode could have flipped no_otp -> otp_required
		// in the narrow window between the pre-check above and this read. Trust only that
		// verification actually SUCCEEDED pre-transaction (otpVerifiedPreTransaction), never
		// just that a phoneVerificationToken string is present - an unverified/garbage token
		// must never slip through here. We can't call out to MSG91 from inside this
		// transaction, so ask the client to resubmit rather than accepting it unverified.
		if (provider.bookingVerificationMode === "otp_required" && !otpVerifiedPreTransaction) {
			throw new BookingError("validation", "This provider now requires phone verification. Please verify your phone number and resubmit.");
		}

		const mode: ProviderBookingDeliveryMode = provider.bookingDeliveryMode === "wa_redirect"
			? "wa_redirect"
			: provider.bookingDeliveryMode === "both" ? "both" : "platform";
		const whatsappNumber = provider.whatsappNumber?.trim() || provider.supportPhone?.trim() || null;

		const existingSubmission = await transaction
			.select({ appointmentId: serviceProviderBookingSubmissionTable.appointmentId })
			.from(serviceProviderBookingSubmissionTable)
			.where(and(eq(serviceProviderBookingSubmissionTable.serviceProviderId, provider.id), eq(serviceProviderBookingSubmissionTable.idempotencyKey, normalized.idempotencyKey)))
			.limit(1);
		if (existingSubmission[0]) {
			const appointment = await transaction.query.serviceProviderAppointmentTable.findFirst({ where: eq(serviceProviderAppointmentTable.id, existingSubmission[0].appointmentId) });
			if (!appointment) throw new BookingError("persistence", "The original booking could not be recovered.");
			const deliveryStatus = mode === "both"
				? whatsappNumber ? "pending" : "failed"
				: appointment.notificationStatus as PublicBookingResult["deliveryStatus"];
			return { mode, whatsappNumber, appointment, deliveryStatus, paymentCapability: appointment.paymentStatus === "pending" && appointment.paymentTiming === "before_session" ? await createPublicPaymentCapability(appointment.id) : null, replayed: true };
		}

		if (!input.offeringId?.trim()) throw new BookingError("validation", "Please choose an Offering.");
		const offering = await transaction.query.serviceProviderOfferingTable.findFirst({
			where: and(eq(serviceProviderOfferingTable.id, input.offeringId.trim()), eq(serviceProviderOfferingTable.serviceProviderId, provider.id)),
		});
		if (!offering) throw new BookingError("validation", "Offering not found.");
		const location = provider.appointmentLocationMode === "multiple"
			? input.locationId?.trim()
				? await transaction.query.serviceProviderPracticeLocationTable.findFirst({
					where: and(
						eq(serviceProviderPracticeLocationTable.id, input.locationId.trim()),
						eq(serviceProviderPracticeLocationTable.serviceProviderId, provider.id),
						eq(serviceProviderPracticeLocationTable.isActive, true),
					),
				})
				: undefined
			: await transaction.query.serviceProviderPracticeLocationTable.findFirst({
				where: and(
					eq(serviceProviderPracticeLocationTable.serviceProviderId, provider.id),
					eq(serviceProviderPracticeLocationTable.isPrimary, true),
					eq(serviceProviderPracticeLocationTable.isActive, true),
				),
			});
		if (!location) throw new BookingError("validation", "That Practice location is no longer available. Please choose another location.");
		const enabledAtLocation = await transaction
			.select({ id: serviceProviderLocationOfferingTable.id })
			.from(serviceProviderLocationOfferingTable)
			.where(and(
				eq(serviceProviderLocationOfferingTable.locationId, location.id),
				eq(serviceProviderLocationOfferingTable.offeringId, offering.id),
			))
			.limit(1);
		if (!enabledAtLocation[0]) throw new BookingError("validation", "That Offering is no longer available at this Practice location. Please choose another Offering.");
		if (!input.appointmentDate || !input.startTime) throw new BookingError("validation", "Appointment date and start time are required.");

		const startAt = resolveProviderLocalDateTime(input.appointmentDate, input.startTime, provider.timezone);
		const endAt = new Date(startAt.getTime() + offering.durationMinutes * 60_000);
		const intervals = await availabilityIntervals(transaction, provider.id, input.appointmentDate, provider.timezone, location.id, provider.appointmentLocationMode);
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
			await withBusyElsewhere(transaction, provider, bookingPolicyFromProvider(provider)),
			provider.timezone,
		);
		if (policyViolation) {
			throw new BookingError("slot_unavailable", bookingPolicyMessage(policyViolation), policyViolation);
		}
		if (mode === "wa_redirect") {
			return { mode, whatsappNumber, appointment: null, deliveryStatus: whatsappNumber ? "pending" : "failed", paymentCapability: null, replayed: false };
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
		const finalIntervals = await availabilityIntervals(transaction, provider.id, input.appointmentDate, provider.timezone, location.id, provider.appointmentLocationMode);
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
			await withBusyElsewhere(transaction, provider, bookingPolicyFromProvider(provider)),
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
			offeringId: offering.id,
			locationId: location.id,
			offeringSnapshot: {
				id: offering.id,
				name: offering.name,
				description: offering.description,
				durationMinutes: offering.durationMinutes,
				price: offering.price,
				isPriceSharedByProvider: offering.isPriceSharedByProvider,
				currency: offering.currency,
			},
			clientId: client.id,
			patientName: normalized.name,
			patientEmail: normalized.email,
			patientPhone: normalized.phone,
			notes: normalized.notes,
			source: "platform_online",
			createdByRole: "client",
			status: resolveInitialAppointmentStatus(provider.approvalMode, Boolean(existingClient)),
			notificationStatus: "not_applicable",
			paymentStatus: isPaymentCollectionAvailable(provider.paymentSettings, Boolean(provider.isPaymentCollectionEnabled)) ? "pending" : "not_required",
			paymentTiming: resolvePaymentTiming(provider.paymentSettings.defaultTiming, offering.paymentTiming),
			startAt,
			endAt,
		}).returning();
		if (!appointment) throw new BookingError("persistence", "Unable to create the appointment.");
		await recordAppointmentEvent(transaction, {
			serviceProviderId: provider.id,
			appointmentId: appointment.id,
			type: "requested",
			patientName: appointment.patientName,
			toStatus: appointment.status,
			toStartAt: appointment.startAt,
		});

		await transaction.insert(serviceProviderBookingSubmissionTable).values({ serviceProviderId: provider.id, idempotencyKey: normalized.idempotencyKey, appointmentId: appointment.id });
		if (mode === "both") {
			await transaction.insert(serviceProviderAppointmentDeliveryAttemptTable).values({ appointmentId: appointment.id, channel: "whatsapp", status: whatsappNumber ? "pending" : "failed", failureCategory: whatsappNumber ? null : "missing_destination" });
		}
		if (mode === "platform" && provider.notifyVia === "whatsapp") {
			const destination = whatsappNumber;
			const [attempt] = await transaction.insert(serviceProviderAppointmentDeliveryAttemptTable).values({
				appointmentId: appointment.id,
				channel: "whatsapp",
				status: destination ? "pending" : "failed",
				failureCategory: destination ? null : "missing_destination",
			}).returning({ id: serviceProviderAppointmentDeliveryAttemptTable.id });
			if (attempt && destination) {
				whatsappJobs.push({
					attemptId: attempt.id,
					destination,
					details: {
						headerStatus: appointmentStatusPhrase(appointment.status),
						patientName: normalized.name,
						patientPhone: normalized.phone,
						patientEmail: normalized.email || null,
						notes: normalized.notes || null,
						serviceName: offering.name,
						dateLabel: formatAppointmentDate(startAt, provider.timezone),
						startTimeLabel: formatAppointmentTime(startAt, provider.timezone),
						statusLabel: appointmentStatusLabel(appointment.status),
						buttonPath: `osteopathy/clients/${client.id}`,
					},
				});
			}
		}

		const deliveryStatus = mode === "both"
			? whatsappNumber ? "pending" : "failed"
			: appointment.notificationStatus as PublicBookingResult["deliveryStatus"];
		const paymentCapability = appointment.paymentStatus === "pending" && appointment.paymentTiming === "before_session"
			? await createPublicPaymentCapability(appointment.id)
			: null;
		return { mode, whatsappNumber, appointment, deliveryStatus, paymentCapability, replayed: false };
	});

	// After the commit so the MSG91 call never holds the write lock, and never
	// lets a delivery problem undo a booking that already succeeded.
	for (const job of whatsappJobs) await deliverWhatsappNotification(job);

	return result;
}

type WhatsappNotificationJob = { attemptId: string; destination: string; details: AppointmentWhatsappDetails };

const STATUS_PHRASES: Record<string, string> = {
	requested: "requested",
	pending: "pending approval",
	accepted: "accepted",
	confirmed: "confirmed",
};

function appointmentStatusPhrase(status: string) {
	return STATUS_PHRASES[status] ?? status;
}

function appointmentStatusLabel(status: string) {
	const phrase = appointmentStatusPhrase(status);
	return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

function formatAppointmentDate(value: Date, timezone: string) {
	return new Intl.DateTimeFormat("en-IN", { timeZone: timezone, weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(value);
}

function formatAppointmentTime(value: Date, timezone: string) {
	return new Intl.DateTimeFormat("en-IN", { timeZone: timezone, hour: "numeric", minute: "2-digit", hour12: true }).format(value).toUpperCase();
}

async function deliverWhatsappNotification(job: WhatsappNotificationJob) {
	let status: "sent" | "failed" = "sent";
	let failureCategory: string | null = null;
	try {
		await sendAppointmentWhatsappNotification(job.destination, job.details);
	} catch (error) {
		status = "failed";
		failureCategory = error instanceof WhatsappSendError ? error.category : "unknown";
		console.error("[booking] WhatsApp notification failed", { attemptId: job.attemptId, failureCategory, message: error instanceof Error ? error.message : String(error) });
	}
	try {
		await db.update(serviceProviderAppointmentDeliveryAttemptTable)
			.set({ status, failureCategory, attemptCount: 1 })
			.where(eq(serviceProviderAppointmentDeliveryAttemptTable.id, job.attemptId));
	} catch (error) {
		console.error("[booking] Could not record WhatsApp delivery result", { attemptId: job.attemptId, message: error instanceof Error ? error.message : String(error) });
	}
}
