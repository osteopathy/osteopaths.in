import { describe, expect, it } from "vitest";
import { eligibleAppointmentOfferings } from "./offering-selection";

describe("eligibleAppointmentOfferings", () => {
	const offerings = [
		{ id: "enabled", locationIds: ["clinic"] },
		{ id: "disabled", locationIds: [] },
	];

	it("rejects a disabled Offering while rescheduling an active Appointment", () => {
		expect(eligibleAppointmentOfferings(offerings, "multiple", "clinic")).toEqual([offerings[0]]);
	});

	it("keeps provider-wide eligible Offerings in Single-location mode", () => {
		expect(eligibleAppointmentOfferings([offerings[0]], "single", "clinic")).toEqual([offerings[0]]);
	});

	it("requires the selected Practice location in Multiple-location mode", () => {
		expect(eligibleAppointmentOfferings(offerings, "multiple", "other")).toEqual([]);
	});
});
