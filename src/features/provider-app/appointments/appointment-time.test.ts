import { describe, expect, it } from "vitest";
import { parseAppointmentTime } from "./appointment-time";

describe("parseAppointmentTime", () => {
	it("reads a time with no zone in the provider's time zone, not the server's", () => {
		// 09:00 in India is 03:30 UTC, whatever zone the server runs in.
		expect(parseAppointmentTime("2026-10-10T09:00:00", "Appointment start", "Asia/Kolkata")).toEqual(new Date("2026-10-10T03:30:00.000Z"));
		expect(parseAppointmentTime("2026-10-10T09:00", "Appointment start", "America/New_York")).toEqual(new Date("2026-10-10T13:00:00.000Z"));
	});

	it("reads a time that carries a zone as it says", () => {
		expect(parseAppointmentTime("2026-10-10T09:00:00Z", "Appointment start", "Asia/Kolkata")).toEqual(new Date("2026-10-10T09:00:00.000Z"));
		expect(parseAppointmentTime("2026-10-10T09:00:00+05:30", "Appointment start", "America/New_York")).toEqual(new Date("2026-10-10T03:30:00.000Z"));
	});

	it("names the field when the value is not a time", () => {
		expect(() => parseAppointmentTime("tomorrow", "Appointment start", "Asia/Kolkata")).toThrow("Appointment start must be a valid date and time.");
		expect(() => parseAppointmentTime("2026-10-10T25:00:00", "Appointment end", "Asia/Kolkata")).toThrow("Appointment end must be a valid date and time.");
	});
});
