import { addDaysToCalendarDate, calendarDateInZone } from "#/features/osteopathy/calendar-date";
import { resolveLocationScheduleIntervals } from "#/features/osteopathy/availability-location";
import { normalizeWeekday } from "#/features/osteopathy/booking-domain";
import { listAvailableStartTimes } from "./available-times";

export type AppointmentDateOption = { value: string; label: string; times: string[] };

type DayInput = Omit<Parameters<typeof listAvailableStartTimes>[0], "date" | "intervals">;

/** The weekday as the schedule tables spell it ("Mon"), for a calendar day in the provider's zone. */
function weekdayOf(date: string, timezone: string) {
	return new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short" }).format(new Date(`${date}T12:00:00.000Z`));
}

/** "Today, 27 Oct", "Tomorrow, 28 Oct", or "Thu, 29 Oct". */
export function appointmentDateLabel(date: string, timezone: string, now = new Date()) {
	const today = calendarDateInZone(now, timezone);
	const short = new Intl.DateTimeFormat("en-IN", { timeZone: timezone, day: "numeric", month: "short" }).format(new Date(`${date}T12:00:00.000Z`));
	if (date === today) return `Today, ${short}`;
	if (date === addDaysToCalendarDate(today, 1)) return `Tomorrow, ${short}`;
	return `${new Intl.DateTimeFormat("en-IN", { timeZone: timezone, weekday: "short" }).format(new Date(`${date}T12:00:00.000Z`))}, ${short}`;
}

/**
 * The days a provider can book an Appointment on, each with its open start
 * times, from today through `daysAhead`. Days with no open time are left out,
 * the same as on the public booking page, so every date offered has a time.
 */
export function listAvailableDates(input: DayInput & {
	daysAhead: number;
	locationId: string;
	locationMode: "single" | "multiple";
	weeklyWindows: Array<{ weekday: string; locationId: string; start: string; end: string }>;
	dateOverrides: Array<{ date: string; locationId: string | null; start: string | null; end: string | null; disabled: boolean }>;
}): AppointmentDateOption[] {
	const now = input.now ?? new Date();
	const first = calendarDateInZone(now, input.timezone);
	const weekly = input.weeklyWindows.map((window) => ({ ...window, weekday: normalizeWeekday(String(window.weekday)) }));
	const dates: AppointmentDateOption[] = [];

	for (let offset = 0; offset <= input.daysAhead; offset += 1) {
		const date = addDaysToCalendarDate(first, offset);
		const overrides = input.dateOverrides.filter((override) => override.date === date);
		const intervals = resolveLocationScheduleIntervals(weekdayOf(date, input.timezone), input.locationId, weekly, overrides, input.locationMode);
		const times = listAvailableStartTimes({ ...input, date, intervals, now });
		if (times.length > 0) dates.push({ value: date, label: appointmentDateLabel(date, input.timezone, now), times });
	}
	return dates;
}

/** Makes sure the day an appointment already sits on, and its own time, can still be chosen when editing. */
export function withCurrentSlot(dates: AppointmentDateOption[], current: { date: string; time: string } | null, timezone: string, now = new Date()) {
	if (!current) return dates;
	const existing = dates.find((option) => option.value === current.date);
	if (!existing) {
		return [...dates, { value: current.date, label: appointmentDateLabel(current.date, timezone, now), times: [current.time] }]
			.sort((a, b) => a.value.localeCompare(b.value));
	}
	if (existing.times.includes(current.time)) return dates;
	return dates.map((option) => (option === existing ? { ...option, times: [...option.times, current.time].sort() } : option));
}

/** Days are offered a fortnight at a time, as on the public booking page; later ones load on request. */
export const DATES_PAGE_DAYS = 14;
const MAX_DAYS_AHEAD = 90;

/**
 * How many days to build for `pages` fortnights, bounded by the provider's own
 * advance limit (or 90 days), and whether later days are still to load.
 */
export function datesPageWindow(pages: number | undefined, maxAdvanceBookingDays: number | null | undefined) {
	const reachableDays = Math.min((maxAdvanceBookingDays ?? MAX_DAYS_AHEAD) + 1, MAX_DAYS_AHEAD);
	const days = Math.min(Math.max(pages ?? 1, 1) * DATES_PAGE_DAYS, reachableDays);
	return { days, hasMore: days < reachableDays };
}
