import type { ScheduleWindow } from "../locations/types";
import type { ProviderAvailabilityMode } from "#/features/osteopathy/types";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

type AvailabilityFormValues = Record<string, unknown>;

function record(value: unknown): Record<string, unknown> {
	return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function localDateString(value: unknown) {
	if (value instanceof Date) {
		const year = value.getFullYear();
		const month = String(value.getMonth() + 1).padStart(2, "0");
		const day = String(value.getDate()).padStart(2, "0");
		return `${year}-${month}-${day}`;
	}
	return String(value ?? "");
}

function normalizeDateOverrides(value: unknown, fallbackLocationId?: string): ScheduleWindow[] {
	return (Array.isArray(value) ? value : []).map((item) => {
		const override = record(item);
		const disabled = Boolean(override.disabled);
		return {
			locationId: disabled ? "" : String(override.locationId || fallbackLocationId || ""),
			date: localDateString(override.date),
			disabled,
			startTime: disabled ? null : String(override.startTime ?? ""),
			endTime: disabled ? null : String(override.endTime ?? ""),
		};
	});
}

export function normalizeAvailabilityFormValues(
	values: AvailabilityFormValues,
	fallbackLocationId?: string,
) {
	const simpleAvailability = record(values.simpleAvailability);
	const simpleTimes = record(simpleAvailability.gp);
	const weeklyByDay = record(values.weekly);
	const weekdayLocations = record(simpleAvailability.weekdayLocations);
	const workingDays = Array.isArray(simpleAvailability.workingDays)
		? simpleAvailability.workingDays.map(String)
		: [];
	const weeklyWindows: ScheduleWindow[] = values.availabilityMode === "simple"
		? workingDays.map((weekday) => ({
			weekday: weekday as ScheduleWindow["weekday"],
			locationId: String(weekdayLocations[weekday.toLowerCase()] || fallbackLocationId || ""),
			startTime: String(simpleTimes.opensAt ?? ""),
			endTime: String(simpleTimes.closesAt ?? ""),
		}))
		: weekdays.flatMap((weekday) => {
			const slots = weeklyByDay[weekday.toLowerCase()];
			return (Array.isArray(slots) ? slots : []).map((item) => {
				const slot = record(item);
				const timing = record(slot.gp);
				return {
					weekday,
					locationId: String(slot.locationId || fallbackLocationId || ""),
					startTime: String(timing.startTime ?? ""),
					endTime: String(timing.endTime ?? ""),
				};
			});
		});

	return {
		availabilityMode: values.availabilityMode as ProviderAvailabilityMode,
		timezone: String(values.timezone ?? ""),
		weeklyWindows,
		dateOverrides: normalizeDateOverrides(values.dateOverrides, fallbackLocationId),
		bookingPolicy: {
			maxAdvanceBookingDays: Number(values.maxAdvanceBookingDays ?? 30) || null,
			minimumBookingNoticeMinutes: Number(values.minBookingNoticeMinutes ?? 60),
			maxBookingsPerDay: Number(values.maxBookingsPerDay ?? 0) || null,
		},
	};
}
