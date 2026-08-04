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

const reservingStatuses = new Set<BookingAppointmentStatus>([
	"requested",
	"pending",
	"accepted",
	"confirmed",
]);

export function normalizeBookingPhone(value: string) {
	return value.replace(/\D/g, "");
}

function localParts(value: Date, timezone: string) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: timezone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).formatToParts(value);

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

export function resolveInitialAppointmentStatus(mode: BookingApprovalMode, hasPreviousVisit: boolean) {
	if (mode === "auto_approve") return "confirmed" as const;
	if (mode === "smart_approval" && hasPreviousVisit) return "confirmed" as const;
	return "requested" as const;
}
