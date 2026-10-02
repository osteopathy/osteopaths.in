import { describe, expect, it } from "vitest";
import {
	addDaysToCalendarDate,
	calendarDateInZone,
	endOfDayInZone,
	isCalendarDate,
	isValidTimezone,
	startOfDayInZone,
} from "./calendar-date";

describe("calendar dates", () => {
	it("recognises real days only", () => {
		expect(isCalendarDate("2026-10-12")).toBe(true);
		expect(isCalendarDate("2026-02-30")).toBe(false);
		expect(isCalendarDate("2026-10-12T00:00:00Z")).toBe(false);
		expect(isCalendarDate(new Date())).toBe(false);
	});

	it("does date arithmetic across month, year and leap days", () => {
		expect(addDaysToCalendarDate("2026-10-31", 1)).toBe("2026-11-01");
		expect(addDaysToCalendarDate("2026-12-31", 1)).toBe("2027-01-01");
		expect(addDaysToCalendarDate("2028-02-28", 1)).toBe("2028-02-29");
		expect(addDaysToCalendarDate("2026-03-01", -1)).toBe("2026-02-28");
	});
});

describe("a day in a zone", () => {
	it("starts and ends on the provider's wall clock, not UTC", () => {
		// India is UTC+5:30: 12 Oct starts at 18:30Z on the 11th.
		expect(startOfDayInZone("2026-10-12", "Asia/Kolkata")).toEqual(new Date("2026-10-11T18:30:00.000Z"));
		expect(endOfDayInZone("2026-10-12", "Asia/Kolkata")).toEqual(new Date("2026-10-12T18:29:59.999Z"));
		// New York is UTC-4 in October.
		expect(startOfDayInZone("2026-10-12", "America/New_York")).toEqual(new Date("2026-10-12T04:00:00.000Z"));
	});

	it("tells which day an instant falls on in a zone", () => {
		const instant = new Date("2026-10-11T20:00:00.000Z");
		expect(calendarDateInZone(instant, "Asia/Kolkata")).toBe("2026-10-12");
		expect(calendarDateInZone(instant, "America/New_York")).toBe("2026-10-11");
		expect(calendarDateInZone(instant, "UTC")).toBe("2026-10-11");
	});

	it("round-trips: the start and the end of a day both land on that day", () => {
		for (const timezone of ["Asia/Kolkata", "America/Los_Angeles", "Pacific/Kiritimati", "Europe/London"]) {
			expect(calendarDateInZone(startOfDayInZone("2026-10-12", timezone), timezone)).toBe("2026-10-12");
			expect(calendarDateInZone(endOfDayInZone("2026-10-12", timezone), timezone)).toBe("2026-10-12");
		}
	});

	it("handles a day that is 23 or 25 hours long when the clocks change", () => {
		// US clocks go back on 1 Nov 2026: that day is 25 hours long.
		const length = endOfDayInZone("2026-11-01", "America/New_York").getTime() + 1 - startOfDayInZone("2026-11-01", "America/New_York").getTime();
		expect(length).toBe(25 * 60 * 60_000);
	});
});

describe("isValidTimezone", () => {
	it("accepts real zones and rejects anything else", () => {
		expect(isValidTimezone("Asia/Kolkata")).toBe(true);
		expect(isValidTimezone("Mars/Olympus")).toBe(false);
		expect(isValidTimezone("")).toBe(false);
		expect(isValidTimezone(undefined)).toBe(false);
	});
});
