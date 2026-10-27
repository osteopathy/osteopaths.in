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
	// An edge that cannot be read (a time that does not exist, or occurs twice, on a clock-change
	// day) is left empty and that interval is read start time by start time instead.
	const edges = input.intervals.map((interval) => {
		try {
			return {
				interval,
				start: resolveProviderLocalDateTime(input.date, interval.start, input.timezone).getTime(),
				end: resolveProviderLocalDateTime(input.date, interval.end, input.timezone).getTime(),
			};
		} catch {
			return { interval, start: null, end: null };
		}
	});
	const readableEdges = edges.filter((edge): edge is { interval: typeof edge.interval; start: number; end: number } => edge.start !== null && edge.end !== null);

	for (const edge of edges) {
		const startMinutes = toMinutes(edge.interval.start);
		const endMinutes = toMinutes(edge.interval.end);
		// With no clock change inside the hours, a start time is the interval's start plus its offset.
		const steady = edge.start !== null && edge.end !== null && edge.end - edge.start === (endMinutes - startMinutes) * 60_000;

		for (let minutes = startMinutes; minutes + input.durationMinutes <= endMinutes; minutes += STEP_MINUTES) {
			const time = formatMinutes(minutes);
			let startAt: Date;
			let fits: boolean;
			if (steady) {
				startAt = new Date((edge.start as number) + (minutes - startMinutes) * 60_000);
				const endsAt = startAt.getTime() + input.durationMinutes * 60_000;
				fits = readableEdges.some((other) => startAt.getTime() - bufferBefore >= other.start && endsAt + bufferAfter <= other.end);
			} else {
				try {
					startAt = resolveProviderLocalDateTime(input.date, time, input.timezone);
					const endAt = new Date(startAt.getTime() + input.durationMinutes * 60_000);
					fits = isWithinAvailability(startAt, endAt, input.intervals, input.timezone, input.bufferBeforeMinutes, input.bufferAfterMinutes);
				} catch {
					continue; // a local time that does not exist, or is ambiguous, around a clock change
				}
			}
			if (!fits) continue;
			const endAt = new Date(startAt.getTime() + input.durationMinutes * 60_000);
			if (bookingPolicyViolation({ startAt, endAt }, input.appointments, input.policy, input.timezone, input.now)) continue;
			times.add(time);
		}
	}

	return [...times].sort();
}
