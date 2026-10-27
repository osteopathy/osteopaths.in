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

	it("uses the length the provider submitted", () => {
		expect(resolveAppointmentEnd(start, 20, { durationMinutes: 45 })).toEqual(new Date("2026-10-10T09:20:00.000Z"));
	});

	it("falls back to the Offering's duration when no length is submitted", () => {
		expect(resolveAppointmentEnd(start, undefined, { durationMinutes: 45 })).toEqual(new Date("2026-10-10T09:45:00.000Z"));
	});

	it("books 30 minutes when neither the form nor the Offering gives a length", () => {
		expect(resolveAppointmentEnd(start, 0, { durationMinutes: 0 })).toEqual(new Date("2026-10-10T09:30:00.000Z"));
		expect(resolveAppointmentEnd(start, undefined, null)).toEqual(new Date("2026-10-10T09:30:00.000Z"));
	});
});
