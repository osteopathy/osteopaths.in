type AppointmentOfferingOption = {
	id: string;
	locationIds: string[];
};

export function eligibleAppointmentOfferings<T extends AppointmentOfferingOption>(
	offerings: T[],
	locationMode: "single" | "multiple",
	selectedLocationId: string,
) {
	return locationMode === "multiple"
		? offerings.filter((offering) => offering.locationIds.includes(selectedLocationId))
		: offerings;
}

export const DEFAULT_APPOINTMENT_MINUTES = 30;

/**
 * When an Appointment ends. The length the provider confirmed in the form
 * decides it; failing that the Offering's own duration; failing that
 * 30 minutes, so an Offering saved with no length
 * still books.
 */
export function resolveAppointmentEnd(startAt: Date, submittedMinutes: number | undefined, offering: { durationMinutes: number } | null | undefined) {
	const isLength = (minutes: number | undefined): minutes is number => Number.isFinite(minutes) && (minutes as number) > 0;
	const minutes = isLength(submittedMinutes) ? submittedMinutes : isLength(offering?.durationMinutes) ? offering.durationMinutes : DEFAULT_APPOINTMENT_MINUTES;
	return new Date(startAt.getTime() + minutes * 60_000);
}
