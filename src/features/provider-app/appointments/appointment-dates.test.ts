import { describe, expect, it } from "vitest";
import { appointmentDateLabel, listAvailableDates, withCurrentSlot } from "./appointment-dates";

// Tuesday 27 Oct 2026, 17:15 in India (11:45 UTC), after the day's hours.
const now = new Date("2026-10-27T11:45:00.000Z");

const base = {
	timezone: "Asia/Kolkata",
	locationId: "loc-1",
	locationMode: "single" as const,
	daysAhead: 7,
	durationMinutes: 30,
	bufferBeforeMinutes: 0,
	bufferAfterMinutes: 0,
	appointments: [],
	policy: { minimumBookingNoticeMinutes: 60, maxAdvanceBookingDays: null, maxBookingsPerDay: null } as never,
	dateOverrides: [],
	now,
};
const weekly = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((weekday) => ({ weekday, locationId: "loc-1", start: "09:00", end: "10:00" }));

describe("listAvailableDates", () => {
	it("leaves out today once its hours have passed and starts at tomorrow", () => {
		const dates = listAvailableDates({ ...base, weeklyWindows: weekly });
		expect(dates[0].value).toBe("2026-10-28");
		expect(dates[0].label).toBe("Tomorrow, 28 Oct");
		expect(dates[0].times).toEqual(["09:00", "09:15", "09:30"]);
	});

	it("skips weekends that have no hours", () => {
		const values = listAvailableDates({ ...base, weeklyWindows: weekly }).map((date) => date.value);
		expect(values).not.toContain("2026-10-31");
		expect(values).not.toContain("2026-11-01");
	});

	it("leaves out a day switched off by a date override", () => {
		const values = listAvailableDates({
			...base,
			weeklyWindows: weekly,
			dateOverrides: [{ date: "2026-10-28", locationId: null, start: null, end: null, disabled: true }],
		}).map((date) => date.value);
		expect(values[0]).toBe("2026-10-29");
	});

	it("includes today while hours remain", () => {
		const morning = new Date("2026-10-27T02:30:00.000Z"); // 08:00 in India
		const dates = listAvailableDates({ ...base, now: morning, weeklyWindows: weekly });
		expect(dates[0]).toMatchObject({ value: "2026-10-27", label: "Today, 27 Oct" });
	});
});

describe("withCurrentSlot", () => {
	it("keeps the day an appointment is on selectable even with no open times", () => {
		const dates = withCurrentSlot([], { date: "2026-10-29", time: "10:30" }, "Asia/Kolkata", now);
		expect(dates).toEqual([{ value: "2026-10-29", label: "Thu, 29 Oct", times: ["10:30"] }]);
	});

	it("adds the appointment's own time to a day that otherwise lacks it", () => {
		const dates = withCurrentSlot([{ value: "2026-10-29", label: "x", times: ["09:00"] }], { date: "2026-10-29", time: "10:30" }, "Asia/Kolkata", now);
		expect(dates[0].times).toEqual(["09:00", "10:30"]);
	});
});

describe("appointmentDateLabel", () => {
	it("names today and tomorrow", () => {
		expect(appointmentDateLabel("2026-10-27", "Asia/Kolkata", now)).toBe("Today, 27 Oct");
		expect(appointmentDateLabel("2026-10-28", "Asia/Kolkata", now)).toBe("Tomorrow, 28 Oct");
	});
});
