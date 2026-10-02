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

/**
 * When an Appointment ends. An Offering's duration decides it; without an
 * Offering the submitted end is used. Throws when the result would not end
 * after it starts, so a form that sends the start as the end still works
 * whenever an Offering is chosen.
 */
export function resolveAppointmentEnd(startAt: Date, submittedEndAt: Date, offering: { durationMinutes: number } | null | undefined) {
	const endAt = offering ? new Date(startAt.getTime() + offering.durationMinutes * 60_000) : submittedEndAt;
	if (startAt >= endAt) {
		throw new Error(offering ? "Appointment end must be after the start." : "Choose an Offering so the Appointment has a length.");
	}
	return endAt;
}
