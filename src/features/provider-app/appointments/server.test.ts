import { describe, expect, it } from "vitest";
import { eligibleAppointmentOfferings, resolveAppointmentEnd } from "./offering-selection";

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

describe("resolveAppointmentEnd", () => {
	const start = new Date("2026-10-10T09:00:00.000Z");

	it("takes the end from the Offering's duration even when the form sends the start as the end", () => {
		expect(resolveAppointmentEnd(start, start, { durationMinutes: 45 })).toEqual(new Date("2026-10-10T09:45:00.000Z"));
	});

	it("uses the submitted end when there is no Offering and it is after the start", () => {
		const end = new Date("2026-10-10T10:00:00.000Z");
		expect(resolveAppointmentEnd(start, end, null)).toEqual(end);
	});

	it("asks for an Offering when there is none and no real end was submitted", () => {
		expect(() => resolveAppointmentEnd(start, start, null)).toThrow(/Choose an Offering/);
	});

	it("rejects an Offering with no length", () => {
		expect(() => resolveAppointmentEnd(start, start, { durationMinutes: 0 })).toThrow(/end must be after the start/);
	});
});
