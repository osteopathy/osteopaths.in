import { resolveProviderLocalDateTime } from "./booking-domain";

/**
 * A calendar day is a `YYYY-MM-DD` string. It names a day on the wall, not a
 * moment, so it carries no time zone until it meets one of the zones below.
 */
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isCalendarDate(value: unknown): value is string {
	if (typeof value !== "string") return false;
	const match = DAY.exec(value);
	if (!match) return false;
	const [, year, month, day] = match.map(Number);
	const check = new Date(Date.UTC(year, month - 1, day));
	return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
}

/** The calendar day an instant falls on in `timezone`. */
export function calendarDateInZone(instant: Date, timezone: string): string {
	const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(instant);
	const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
	return `${part("year")}-${part("month")}-${part("day")}`;
}

/** The day `days` after (or before, if negative) a calendar day. Pure date arithmetic; no zone involved. */
export function addDaysToCalendarDate(date: string, days: number): string {
	if (!isCalendarDate(date)) throw new Error("Choose a valid date.");
	const [year, month, day] = date.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** The first moment of a calendar day in `timezone`. */
export function startOfDayInZone(date: string, timezone: string): Date {
	if (!isCalendarDate(date)) throw new Error("Choose a valid date.");
	return resolveProviderLocalDateTime(date, "00:00", timezone);
}

/** The last moment of a calendar day in `timezone`: one millisecond before the next day starts. */
export function endOfDayInZone(date: string, timezone: string): Date {
	return new Date(startOfDayInZone(addDaysToCalendarDate(date, 1), timezone).getTime() - 1);
}

/** True when `timezone` is a zone the runtime knows. */
export function isValidTimezone(timezone: unknown): timezone is string {
	if (typeof timezone !== "string" || !timezone.trim()) return false;
	try {
		new Intl.DateTimeFormat("en-US", { timeZone: timezone });
		return true;
	} catch {
		return false;
	}
}

/**
 * The moments a "from this day to that day" filter covers in `timezone`: from
 * the start of the first day up to, but not including, the start of the day
 * after the last. Either end may be left out.
 */
export function dayRangeInZone(
	range: { from?: string; to?: string },
	timezone: string,
	label: string,
): { from?: Date; to?: Date } {
	for (const value of [range.from, range.to]) {
		if (value !== undefined && !isCalendarDate(value)) throw new Error(`${label} dates must use YYYY-MM-DD format.`);
	}
	const from = range.from ? startOfDayInZone(range.from, timezone) : undefined;
	const to = range.to ? startOfDayInZone(addDaysToCalendarDate(range.to, 1), timezone) : undefined;
	if (from && to && from >= to) throw new Error(`The ${label.toLowerCase()} start date must be before the end date.`);
	return { from, to };
}
