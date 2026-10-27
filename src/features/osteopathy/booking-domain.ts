export type BookingApprovalMode = "auto_approve" | "manual_approval" | "smart_approval";
export type BookingAppointmentStatus =
	| "requested"
	| "pending"
	| "accepted"
	| "confirmed"
	| "rejected"
	| "withdrawn"
	| "cancelled"
	| "completed"
	| "no-show";

type AvailabilityInterval = { start: string; end: string };
type AppointmentInterval = {
	startAt: Date;
	endAt: Date;
	status: BookingAppointmentStatus;
};

export type BookingPolicy = {
	maxAdvanceBookingDays: number | null;
	minimumBookingNoticeMinutes: number;
	maxBookingsPerDay: number | null;
	/**
	 * Times the same person is already booked through their other Service
	 * profiles. They block overlapping slots here but never count toward this
	 * profile's daily cap, and carry no details: busy, not who or what.
	 */
	busyElsewhere?: AppointmentInterval[];
};

export type BookingPolicyViolation =
	| "outside_availability"
	| "overlap"
	| "maximum_advance"
	| "minimum_notice"
	| "daily_limit";

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function normalizeWeekday(value: string) {
	const normalized = value.trim().slice(0, 3).toLowerCase();
	const weekday = WEEKDAY_NAMES.find((name) => name.toLowerCase() === normalized);
	if (!weekday) throw new Error(`Invalid weekday "${value}".`);
	return weekday;
}

export class BookingPolicyError extends Error {
	constructor(public readonly code: BookingPolicyViolation, message: string) {
		super(message);
		this.name = "BookingPolicyError";
	}
}

export function bookingPolicyMessage(violation: BookingPolicyViolation) {
	if (violation === "outside_availability") return "The appointment is outside the provider's availability.";
	if (violation === "maximum_advance") return "That date is too far in advance to book.";
	if (violation === "minimum_notice") return "That appointment does not meet the provider's minimum notice.";
	if (violation === "daily_limit") return "The provider has reached the appointment limit for that day.";
	return "That time is no longer available.";
}

export const bookingPolicyViolationMessage = bookingPolicyMessage;

export function bookingPolicyFromProvider(provider: unknown): BookingPolicy {
	const values = provider as Record<string, unknown>;
	const nested = values.bookingPolicy as Record<string, unknown> | undefined;
	const source = nested && typeof nested === "object" ? nested : values;
	return {
		maxAdvanceBookingDays: typeof source.maxAdvanceBookingDays === "number" ? source.maxAdvanceBookingDays : null,
		minimumBookingNoticeMinutes: typeof source.minimumBookingNoticeMinutes === "number"
			? source.minimumBookingNoticeMinutes
			: 60,
		maxBookingsPerDay: typeof source.maxBookingsPerDay === "number" ? source.maxBookingsPerDay : null,
	};
}

export function isValidMinimumBookingNotice(minutes: unknown): minutes is number {
	return Number.isInteger(minutes) && (minutes as number) >= 0 && (minutes as number) % 15 === 0;
}

function addCalendarDays(date: string, days: number) {
	const value = new Date(`${date}T12:00:00.000Z`);
	value.setUTCDate(value.getUTCDate() + days);
	return value.toISOString().slice(0, 10);
}

export function resolveBookingAvailabilityPage(
	firstDate: string,
	maxAdvanceBookingDays: number | null,
	startDate?: string,
) {
	const pageStart = startDate && startDate > firstDate ? startDate : firstDate;
	const maximumDate = maxAdvanceBookingDays == null
		? null
		: addCalendarDays(firstDate, maxAdvanceBookingDays);
	if (maximumDate && pageStart > maximumDate) {
		return { startDate: pageStart, endDate: pageStart, days: -1, nextStartDate: null };
	}
	const pageEnd = maximumDate && maximumDate < addCalendarDays(pageStart, 89)
		? maximumDate
		: addCalendarDays(pageStart, 89);
	const days = Math.round((
		new Date(`${pageEnd}T12:00:00.000Z`).getTime() - new Date(`${pageStart}T12:00:00.000Z`).getTime()
	) / (24 * 60 * 60_000));
	return {
		startDate: pageStart,
		endDate: pageEnd,
		days,
		nextStartDate: maximumDate === pageEnd ? null : addCalendarDays(pageEnd, 1),
	};
}

const reservingStatuses = new Set<BookingAppointmentStatus>([
	"requested",
	"pending",
	"accepted",
	"confirmed",
]);

export function normalizeBookingPhone(value: string) {
	return value.replace(/\D/g, "");
}

// Building an Intl.DateTimeFormat is far slower than using one, and a day's start times
// read the local time hundreds of times, so one formatter is kept for each zone.
const localPartsFormatters = new Map<string, Intl.DateTimeFormat>();

function localPartsFormatter(timezone: string) {
	let formatter = localPartsFormatters.get(timezone);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat("en-US", {
			timeZone: timezone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		});
		localPartsFormatters.set(timezone, formatter);
	}
	return formatter;
}

function localParts(value: Date, timezone: string) {
	const parts = localPartsFormatter(timezone).formatToParts(value);

	return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

function matchesLocal(value: Date, year: number, month: number, day: number, hour: number, minute: number, timezone: string) {
	const parts = localParts(value, timezone);
	return Number(parts.year) === year
		&& Number(parts.month) === month
		&& Number(parts.day) === day
		&& Number(parts.hour) === hour
		&& Number(parts.minute) === minute;
}

export function resolveProviderLocalDateTime(date: string, time: string, timezone: string) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,2}:\d{2}$/.test(time)) {
		throw new Error("Choose a valid appointment date and start time.");
	}

	const [year, month, day] = date.split("-").map(Number);
	const [hour, minute] = time.split(":").map(Number);
	const localAsUtc = Date.UTC(year, month - 1, day, hour, minute);
	if (!Number.isFinite(localAsUtc) || hour > 23 || minute > 59) {
		throw new Error("Choose a valid appointment date and start time.");
	}

	let candidate = localAsUtc;
	for (let attempt = 0; attempt < 4; attempt += 1) {
		const parts = localParts(new Date(candidate), timezone);
		const representedAsUtc = Date.UTC(
			Number(parts.year),
			Number(parts.month) - 1,
			Number(parts.day),
			Number(parts.hour),
			Number(parts.minute),
		);
		candidate -= representedAsUtc - localAsUtc;
	}

	const matches: number[] = [];
	for (let offset = -3 * 60; offset <= 3 * 60; offset += 15) {
		const possible = candidate + offset * 60_000;
		if (matchesLocal(new Date(possible), year, month, day, hour, minute, timezone)) {
			matches.push(possible);
		}
	}

	const uniqueMatches = [...new Set(matches)];
	if (uniqueMatches.length === 0) throw new Error("The requested local time does not exist.");
	if (uniqueMatches.length > 1) throw new Error("The requested local time is ambiguous.");
	return new Date(uniqueMatches[0]);
}

function localDate(value: Date, timezone: string) {
	const parts = localParts(value, timezone);
	return `${parts.year}-${parts.month}-${parts.day}`;
}

export function isWithinAvailability(
	startAt: Date,
	endAt: Date,
	intervals: AvailabilityInterval[],
	timezone: string,
	bufferBeforeMinutes: number,
	bufferAfterMinutes: number,
) {
	const date = localDate(startAt, timezone);
	if (date !== localDate(endAt, timezone)) return false;

	const bufferedStart = startAt.getTime() - bufferBeforeMinutes * 60_000;
	const bufferedEnd = endAt.getTime() + bufferAfterMinutes * 60_000;
	return intervals.some((interval) => {
		const intervalStart = resolveProviderLocalDateTime(date, interval.start, timezone).getTime();
		const intervalEnd = resolveProviderLocalDateTime(date, interval.end, timezone).getTime();
		return bufferedStart >= intervalStart && bufferedEnd <= intervalEnd;
	});
}

export function hasAppointmentOverlap(candidate: Omit<AppointmentInterval, "status">, appointments: AppointmentInterval[]) {
	return appointments.some((appointment) => {
		if (!reservingStatuses.has(appointment.status)) return false;
		return candidate.startAt < appointment.endAt && candidate.endAt > appointment.startAt;
	});
}

/**
 * Applies the rules common to public requests, provider-created Appointments,
 * and reschedules. Undefined or null policy values intentionally disable the
 * corresponding rule for backwards compatibility.
 */
export function bookingPolicyViolation(
	candidate: Omit<AppointmentInterval, "status">,
	appointments: AppointmentInterval[],
	policy: BookingPolicy,
	timezone: string,
	now = new Date(),
): BookingPolicyViolation | null {
	const maxAdvanceDays = policy.maxAdvanceBookingDays;
	if (maxAdvanceDays != null && Number.isFinite(maxAdvanceDays) && maxAdvanceDays >= 0) {
		if (candidate.startAt.getTime() > now.getTime() + maxAdvanceDays * 24 * 60 * 60_000) return "maximum_advance";
	}

	const minimumNoticeMinutes = policy.minimumBookingNoticeMinutes;
	if (minimumNoticeMinutes != null && Number.isFinite(minimumNoticeMinutes) && minimumNoticeMinutes >= 0) {
		if (candidate.startAt.getTime() < now.getTime() + minimumNoticeMinutes * 60_000) return "minimum_notice";
	}

	if (hasAppointmentOverlap(candidate, appointments)) return "overlap";
	if (policy.busyElsewhere && hasAppointmentOverlap(candidate, policy.busyElsewhere)) return "overlap";

	const dailyLimit = policy.maxBookingsPerDay;
	if (dailyLimit != null && Number.isFinite(dailyLimit) && dailyLimit > 0) {
		const candidateDate = localDate(candidate.startAt, timezone);
		const appointmentsForDay = appointments.filter((appointment) =>
			reservingStatuses.has(appointment.status)
			&& localDate(appointment.startAt, timezone) === candidateDate,
		).length;
		if (appointmentsForDay >= dailyLimit) return "daily_limit";
	}

	return null;
}

export function resolveInitialAppointmentStatus(mode: BookingApprovalMode, hasPreviousVisit: boolean) {
	if (mode === "auto_approve") return "confirmed" as const;
	if (mode === "smart_approval" && hasPreviousVisit) return "confirmed" as const;
	return "requested" as const;
}
