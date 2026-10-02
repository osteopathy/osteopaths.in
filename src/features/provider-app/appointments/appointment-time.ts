import { resolveProviderLocalDateTime } from "#/features/osteopathy/booking-domain";

const ZONELESS_DATE_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{1,2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/;

/**
 * Reads an Appointment time the provider typed. A time with no zone, such as
 * `2026-10-10T09:00:00`, is the provider's own local time, so it is read in the
 * provider's time zone, never the server's (a worker runs in UTC and would
 * shift it). A time that carries a zone or offset is read as it says.
 */
export function parseAppointmentTime(value: string, label: string, timezone: string): Date {
	const zoneless = ZONELESS_DATE_TIME.exec(value.trim());
	if (zoneless) {
		try {
			return resolveProviderLocalDateTime(zoneless[1], zoneless[2], timezone);
		} catch {
			throw new Error(`${label} must be a valid date and time.`);
		}
	}

	const timestamp = Date.parse(value);
	if (!Number.isFinite(timestamp)) throw new Error(`${label} must be a valid date and time.`);
	return new Date(timestamp);
}
