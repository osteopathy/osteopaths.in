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
	const bufferBefore = input.bufferBeforeMinutes * 60_000;
	const bufferAfter = input.bufferAfterMinutes * 60_000;

	// Each interval's edges as instants, read once for the day. Turning a local time into an
	// instant is slow, so it is done for the edges and not for every start time between them.
	const edges: Array<{ interval: { start: string; end: string }; start: number; end: number }> = [];
	for (const interval of input.intervals) {
		try {
			edges.push({
				interval,
				start: resolveProviderLocalDateTime(input.date, interval.start, input.timezone).getTime(),
				end: resolveProviderLocalDateTime(input.date, interval.end, input.timezone).getTime(),
			});
		} catch {
			continue; // a local time that does not exist, around a clock change
		}
	}

	for (const edge of edges) {
		const startMinutes = toMinutes(edge.interval.start);
		const endMinutes = toMinutes(edge.interval.end);
		// With no clock change inside the hours, a start time is the interval's start plus its offset.
		const steady = edge.end - edge.start === (endMinutes - startMinutes) * 60_000;

		for (let minutes = startMinutes; minutes + input.durationMinutes <= endMinutes; minutes += STEP_MINUTES) {
			const time = formatMinutes(minutes);
			let startAt: Date;
			if (steady) {
				startAt = new Date(edge.start + (minutes - startMinutes) * 60_000);
			} else {
				try {
					startAt = resolveProviderLocalDateTime(input.date, time, input.timezone);
				} catch {
					continue; // a local time that does not exist, around a clock change
				}
			}
			const endAt = new Date(startAt.getTime() + input.durationMinutes * 60_000);

			const fits = steady
				? edges.some((other) => startAt.getTime() - bufferBefore >= other.start && endAt.getTime() + bufferAfter <= other.end)
				: isWithinAvailability(startAt, endAt, input.intervals, input.timezone, input.bufferBeforeMinutes, input.bufferAfterMinutes);
			if (!fits) continue;
			if (bookingPolicyViolation({ startAt, endAt }, input.appointments, input.policy, input.timezone, input.now)) continue;
			times.add(time);
		}
	}

	return [...times].sort();
}
