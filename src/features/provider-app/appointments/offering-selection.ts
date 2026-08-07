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
