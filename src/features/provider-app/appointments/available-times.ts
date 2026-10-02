import {
	bookingPolicyViolation,
	isWithinAvailability,
	resolveProviderLocalDateTime,
	type BookingPolicy,
} from "#/features/osteopathy/booking-domain";

type AppointmentInterval = Parameters<typeof bookingPolicyViolation>[1][number];

/** Start times are offered every 15 minutes, as on the public booking page. */
const STEP_MINUTES = 15;

function toMinutes(time: string) {
	const [hour, minute] = time.split(":").map(Number);
	return hour * 60 + minute;
}

function formatMinutes(minutes: number) {
	return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/**
 * The start times a provider can pick for an Appointment on `date`. It uses
 * the same checks the save path does (hours, buffers, overlap, notice, daily
 * cap), so every time listed is one that will be accepted.
 */
export function listAvailableStartTimes(input: {
	date: string;
	timezone: string;
	intervals: Array<{ start: string; end: string }>;
	durationMinutes: number;
	bufferBeforeMinutes: number;
	bufferAfterMinutes: number;
	appointments: AppointmentInterval[];
	policy: BookingPolicy;
	now?: Date;
}): string[] {
	const times = new Set<string>();

	for (const interval of input.intervals) {
		const intervalEnd = toMinutes(interval.end);
		for (let minutes = toMinutes(interval.start); minutes + input.durationMinutes <= intervalEnd; minutes += STEP_MINUTES) {
			const time = formatMinutes(minutes);
			let startAt: Date;
			try {
				startAt = resolveProviderLocalDateTime(input.date, time, input.timezone);
			} catch {
				continue; // a local time that does not exist, around a clock change
			}
			const endAt = new Date(startAt.getTime() + input.durationMinutes * 60_000);

			if (!isWithinAvailability(startAt, endAt, input.intervals, input.timezone, input.bufferBeforeMinutes, input.bufferAfterMinutes)) continue;
			if (bookingPolicyViolation({ startAt, endAt }, input.appointments, input.policy, input.timezone, input.now)) continue;
			times.add(time);
		}
	}

	return [...times].sort();
}
