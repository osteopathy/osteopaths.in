export function resolveAvailabilityLocationId(
	locationMode: "single" | "multiple",
	primaryLocationId: string | undefined,
	selectedLocationId: string | undefined,
	fallbackLocationId?: string | null,
) {
	return locationMode === "multiple"
		? selectedLocationId || fallbackLocationId || undefined
		: primaryLocationId || fallbackLocationId || undefined;
}

export function resolveUnambiguousLocationId(
	locationMode: "single" | "multiple",
	selectedLocationId: string | undefined,
	bookableLocations: Array<{ id: string }>,
) {
	return locationMode === "multiple" && !selectedLocationId && bookableLocations.length === 1
		? bookableLocations[0].id
		: selectedLocationId;
}

type WeeklyLocationWindow = {
	weekday: string;
	locationId: string | null;
	start: string;
	end: string;
};

type DateLocationWindow = {
	date: string;
	locationId: string | null;
	start: string | null;
	end: string | null;
	disabled: boolean;
};

export function resolveLocationScheduleIntervals(
	weekday: string,
	locationId: string,
	weeklyWindows: WeeklyLocationWindow[],
	dateOverrides: DateLocationWindow[],
	locationMode: "single" | "multiple" = "multiple",
) {
	const relevantOverrides = locationMode === "single"
		? dateOverrides.filter((window) => window.locationId === null || window.locationId === locationId)
		: dateOverrides;
	if (relevantOverrides.length > 0) {
		if (relevantOverrides.some((window) => window.disabled)) return [];
		return relevantOverrides
			.filter((window) => window.locationId === locationId && window.start && window.end)
			.map((window) => ({ start: window.start as string, end: window.end as string }));
	}

	return weeklyWindows
		.filter((window) => window.locationId === locationId && window.weekday === weekday)
		.map((window) => ({ start: window.start, end: window.end }));
}

export async function hasFutureAvailabilityForAnyOffering(
	offerings: Array<{ id: string }>,
	hasFutureAvailability: (offeringId: string) => Promise<boolean>,
) {
	for (const offering of offerings) {
		if (await hasFutureAvailability(offering.id)) return true;
	}
	return false;
}
