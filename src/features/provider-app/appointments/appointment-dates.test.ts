import { describe, expect, it } from "vitest";
import { appointmentDateLabel, datesPageWindow, listAvailableDates, withCurrentSlot } from "./appointment-dates";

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

describe("never offers a time that is already taken", () => {
	// Wed 28 Oct 2026, 09:00 to 09:30 India, as instants.
	const taken = (status: string) => ({ startAt: new Date("2026-10-28T03:30:00.000Z"), endAt: new Date("2026-10-28T04:00:00.000Z"), status: status as never });
	const timesOn28 = (status: string) => listAvailableDates({ ...base, weeklyWindows: weekly, appointments: [taken(status)] })[0].times;

	it.each(["requested", "pending", "accepted", "confirmed"])("blocks the slot while an appointment is %s", (status) => {
		const times = timesOn28(status);
		expect(times).not.toContain("09:00");
		expect(times).not.toContain("09:15");
	});

	it.each(["cancelled", "rejected", "withdrawn", "completed", "no-show"])("frees the slot once an appointment is %s", (status) => {
		expect(timesOn28(status)).toContain("09:00");
	});

	it("still offers the time an appointment ends at", () => {
		expect(timesOn28("confirmed")).toContain("09:30");
	});
});

describe("datesPageWindow", () => {
	it("starts with a fortnight and has more to load", () => {
		expect(datesPageWindow(undefined, null)).toEqual({ days: 14, hasMore: true });
		expect(datesPageWindow(2, null)).toEqual({ days: 28, hasMore: true });
	});

	it("stops at the provider's advance limit", () => {
		expect(datesPageWindow(1, 30)).toEqual({ days: 14, hasMore: true });
		expect(datesPageWindow(3, 30)).toEqual({ days: 31, hasMore: false });
		expect(datesPageWindow(1, 7)).toEqual({ days: 8, hasMore: false });
	});

	it("never goes beyond 90 days", () => {
		expect(datesPageWindow(7, null)).toEqual({ days: 90, hasMore: false });
		expect(datesPageWindow(7, 365)).toEqual({ days: 90, hasMore: false });
	});
});
