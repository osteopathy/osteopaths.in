import { describe, expect, it } from "vitest";
import { listAvailableStartTimes } from "./available-times";

const base = {
	date: "2026-10-12",
	timezone: "Asia/Kolkata",
	intervals: [{ start: "09:00", end: "11:00" }],
	durationMinutes: 30,
	bufferBeforeMinutes: 0,
	bufferAfterMinutes: 0,
	appointments: [],
	policy: { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: null },
	now: new Date("2026-10-01T00:00:00.000Z"),
};

// 09:00 India on the test date, as an instant
const at = (time: string) => new Date(`2026-10-12T${time}:00+05:30`);

describe("listAvailableStartTimes", () => {
	it("lists every 15 minutes inside the hours, leaving room for the whole appointment", () => {
		expect(listAvailableStartTimes(base)).toEqual(["09:00", "09:15", "09:30", "09:45", "10:00", "10:15", "10:30"]);
	});

	it("leaves out times that would overlap an existing appointment", () => {
		const appointments = [{ startAt: at("09:30"), endAt: at("10:00"), status: "confirmed" as const }];
		expect(listAvailableStartTimes({ ...base, appointments })).toEqual(["09:00", "10:00", "10:15", "10:30"]);
	});

	it("ignores cancelled appointments", () => {
		const appointments = [{ startAt: at("09:30"), endAt: at("10:00"), status: "cancelled" as const }];
		expect(listAvailableStartTimes({ ...base, appointments })).toContain("09:30");
	});

	it("keeps the buffers inside the hours", () => {
		const times = listAvailableStartTimes({ ...base, bufferBeforeMinutes: 15, bufferAfterMinutes: 15 });
		expect(times[0]).toBe("09:15");
		expect(times[times.length - 1]).toBe("10:15");
	});

	it("leaves out times that do not meet the minimum notice", () => {
		const now = at("09:00");
		const times = listAvailableStartTimes({ ...base, now, policy: { ...base.policy, minimumBookingNoticeMinutes: 30 } });
		expect(times[0]).toBe("09:30");
	});

	it("leaves out times blocked by the person's other Service profiles", () => {
		const busyElsewhere = [{ startAt: at("10:00"), endAt: at("11:00"), status: "confirmed" as const }];
		expect(listAvailableStartTimes({ ...base, policy: { ...base.policy, busyElsewhere } })).toEqual(["09:00", "09:15", "09:30"]);
	});

	it("returns nothing when there are no hours that day, or the offering is longer than the hours", () => {
		expect(listAvailableStartTimes({ ...base, intervals: [] })).toEqual([]);
		expect(listAvailableStartTimes({ ...base, durationMinutes: 180 })).toEqual([]);
	});

	it("merges several intervals without repeats", () => {
		const times = listAvailableStartTimes({ ...base, intervals: [{ start: "09:00", end: "09:45" }, { start: "09:30", end: "10:15" }] });
		expect(times).toEqual(["09:00", "09:15", "09:30", "09:45"]);
	});

	it("skips local times that do not exist on a clock-change day", () => {
		// New York springs forward on 2026-03-08: 02:00 becomes 03:00.
		const times = listAvailableStartTimes({
			...base,
			date: "2026-03-08",
			timezone: "America/New_York",
			intervals: [{ start: "01:00", end: "05:00" }],
			now: new Date("2026-03-01T00:00:00.000Z"),
		});
		expect(times).toContain("01:30");
		expect(times).toContain("03:00");
		expect(times).not.toContain("02:15");
	});
});
