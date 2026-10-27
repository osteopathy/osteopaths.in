import { addDaysToCalendarDate, calendarDateInZone, dayRangeInZone } from "#/features/osteopathy/calendar-date";
import type { AppointmentListFilters } from "./server";

/**
 * The window of start times the Appointments list loads. With no dates picked
 * it begins at the start of today in the provider's zone, so the list opens on
 * what is coming up; picking a date range is how earlier days are reached.
 */
export function appointmentListRange(filters: Pick<AppointmentListFilters, "from" | "to">, timezone: string, now = new Date()) {
	if (!filters.from && !filters.to) {
		return dayRangeInZone({ from: calendarDateInZone(now, timezone) }, timezone, "Appointment");
	}
	return dayRangeInZone(filters, timezone, "Appointment");
}

const timeFormat = (timezone: string) => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: timezone });

/** "10:30 – 11:00 am" in the provider's zone. */
export function formatAppointmentTimeRange(startAt: Date | string | number, endAt: Date | string | number, timezone: string) {
	const format = timeFormat(timezone);
	return `${format.format(new Date(startAt))} – ${format.format(new Date(endAt))}`;
}

/** Whole minutes between start and end. */
export function appointmentMinutes(startAt: Date | string | number, endAt: Date | string | number) {
	return Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60_000);
}

/** A heading for a day: "Today", "Tomorrow", or "Thu, 29 Oct 2026". */
export function appointmentDayHeading(startAt: Date | string | number, timezone: string, now = new Date()) {
	const day = calendarDateInZone(new Date(startAt), timezone);
	const today = calendarDateInZone(now, timezone);
	if (day === today) return "Today";
	if (day === addDaysToCalendarDate(today, 1)) return "Tomorrow";
	return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: timezone }).format(new Date(startAt));
}

/** The day an appointment falls on in the provider's zone, as YYYY-MM-DD. */
export function appointmentDay(startAt: Date | string | number, timezone: string) {
	return calendarDateInZone(new Date(startAt), timezone);
}

export const STATUS_PILLS: Record<string, { label: string; className: string }> = {
	requested: { label: "Requested", className: "bg-amber-100 text-amber-900" },
	pending: { label: "Pending", className: "bg-amber-100 text-amber-900" },
	accepted: { label: "Accepted", className: "bg-sky-100 text-sky-900" },
	confirmed: { label: "Confirmed", className: "bg-emerald-100 text-emerald-900" },
	completed: { label: "Completed", className: "bg-slate-200 text-slate-800" },
	cancelled: { label: "Cancelled", className: "bg-rose-100 text-rose-900" },
	rejected: { label: "Rejected", className: "bg-rose-100 text-rose-900" },
	withdrawn: { label: "Withdrawn", className: "bg-slate-200 text-slate-800" },
	"no-show": { label: "No-show", className: "bg-orange-100 text-orange-900" },
};

/** Statuses that no longer hold a place in the schedule. */
export const INACTIVE_STATUSES = ["cancelled", "rejected", "withdrawn"] as const;

/**
 * The range the Appointments filter opens with: today through the day of the
 * last appointment already booked, or just today when nothing is booked ahead.
 */
export function defaultAppointmentRange(lastStartAt: Date | null | undefined, timezone: string, now = new Date()) {
	const from = calendarDateInZone(now, timezone);
	const last = lastStartAt ? calendarDateInZone(lastStartAt, timezone) : from;
	return { from, to: last > from ? last : from };
}

export type AppointmentDayGroup<T> = { day: string; heading: string; appointments: T[] };

/**
 * Appointments grouped by the provider's day, oldest first. Today and Tomorrow
 * also get a group when they fall inside the range but nothing is booked, so an
 * empty day reads as empty and not as missing; other empty days are left out.
 */
export function groupAppointmentsByDay<T extends { startAt: Date | string | number }>(
	appointments: T[],
	timezone: string,
	options: { from?: string; to?: string; includeEmptyDays?: boolean } = {},
	now = new Date(),
): Array<AppointmentDayGroup<T>> {
	const groups: Array<AppointmentDayGroup<T>> = [];
	for (const appointment of appointments) {
		const day = appointmentDay(appointment.startAt, timezone);
		const last = groups[groups.length - 1];
		if (last?.day === day) last.appointments.push(appointment);
		else groups.push({ day, heading: appointmentDayHeading(appointment.startAt, timezone, now), appointments: [appointment] });
	}
	if (options.includeEmptyDays) {
		const today = calendarDateInZone(now, timezone);
		for (const day of [today, addDaysToCalendarDate(today, 1)]) {
			const inRange = (!options.from || day >= options.from) && (!options.to || day <= options.to);
			if (inRange && !groups.some((group) => group.day === day)) {
				groups.push({ day, heading: appointmentDayHeading(new Date(`${day}T12:00:00Z`), "UTC", new Date(`${today}T12:00:00Z`)), appointments: [] });
			}
		}
		groups.sort((a, b) => a.day.localeCompare(b.day));
	}
	return groups;
}

/** What to tell the provider when the list is empty, given the filters in force. */
export function emptyAppointmentsMessage(filters: { from?: string; to?: string; status?: string }, usingDefaultRange: boolean) {
	if (usingDefaultRange && !filters.status) return "Nothing is booked yet. Add an appointment to get started.";
	const day = (value: string) => {
		const [year, month, date] = value.split("-").map(Number);
		return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(year, month - 1, date));
	};
	const kind = filters.status ? `${(STATUS_PILLS[filters.status]?.label ?? filters.status).toLowerCase()} appointments` : "appointments";
	if (filters.from && filters.to) return `No ${kind} from ${day(filters.from)} to ${day(filters.to)}.`;
	if (filters.from) return `No ${kind} from ${day(filters.from)} onward.`;
	if (filters.to) return `No ${kind} up to ${day(filters.to)}.`;
	return `No ${kind}.`;
}
