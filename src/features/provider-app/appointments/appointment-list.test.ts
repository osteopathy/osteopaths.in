import { describe, expect, it } from "vitest";
import { appointmentDayHeading, appointmentListRange, appointmentMinutes, defaultAppointmentRange, emptyAppointmentsMessage, formatAppointmentTimeRange, groupAppointmentsByDay } from "./appointment-list";

// 2026-10-29 10:00 in India, 04:30 UTC.
const now = new Date("2026-10-29T04:30:00.000Z");

describe("appointmentListRange", () => {
	it("starts at the beginning of today in the provider's zone when no dates are picked", () => {
		const { from, to } = appointmentListRange({}, "Asia/Kolkata", now);
		expect(from).toEqual(new Date("2026-10-28T18:30:00.000Z"));
		expect(to).toBeUndefined();
	});

	it("uses the picked dates and no longer clips to today", () => {
		const { from, to } = appointmentListRange({ from: "2026-09-01", to: "2026-09-30" }, "Asia/Kolkata", now);
		expect(from).toEqual(new Date("2026-08-31T18:30:00.000Z"));
		expect(to).toEqual(new Date("2026-09-30T18:30:00.000Z"));
	});

	it("keeps an end date alone open at the start, so past days can be reached", () => {
		expect(appointmentListRange({ to: "2026-09-30" }, "Asia/Kolkata", now).from).toBeUndefined();
	});
});

describe("appointment display", () => {
	it("formats the time range in the provider's zone", () => {
		expect(formatAppointmentTimeRange("2026-10-29T05:00:00.000Z", "2026-10-29T05:30:00.000Z", "Asia/Kolkata")).toBe("10:30 am – 11:00 am");
	});

	it("counts the minutes of an appointment", () => {
		expect(appointmentMinutes("2026-10-29T05:00:00.000Z", "2026-10-29T05:45:00.000Z")).toBe(45);
	});

	it("names today and tomorrow, and dates the rest", () => {
		expect(appointmentDayHeading("2026-10-29T05:00:00.000Z", "Asia/Kolkata", now)).toBe("Today");
		expect(appointmentDayHeading("2026-10-30T05:00:00.000Z", "Asia/Kolkata", now)).toBe("Tomorrow");
		expect(appointmentDayHeading("2026-11-02T05:00:00.000Z", "Asia/Kolkata", now)).toMatch(/Mon, 2 Nov,? 2026/);
	});
});

describe("defaultAppointmentRange", () => {
	it("runs from today to the day of the last booked appointment", () => {
		expect(defaultAppointmentRange(new Date("2026-12-05T05:00:00.000Z"), "Asia/Kolkata", now)).toEqual({ from: "2026-10-29", to: "2026-12-05" });
	});

	it("is just today when nothing is booked ahead", () => {
		expect(defaultAppointmentRange(null, "Asia/Kolkata", now)).toEqual({ from: "2026-10-29", to: "2026-10-29" });
	});

	it("never ends before it starts", () => {
		expect(defaultAppointmentRange(new Date("2026-10-01T05:00:00.000Z"), "Asia/Kolkata", now)).toEqual({ from: "2026-10-29", to: "2026-10-29" });
	});
});

describe("groupAppointmentsByDay", () => {
	const at = (iso: string) => ({ startAt: new Date(iso) });

	it("groups by the provider's day, oldest first", () => {
		const groups = groupAppointmentsByDay([at("2026-10-29T04:30:00.000Z"), at("2026-10-29T08:00:00.000Z"), at("2026-11-02T05:00:00.000Z")], "Asia/Kolkata", {}, now);
		expect(groups.map((group) => [group.heading, group.appointments.length])).toEqual([["Today", 2], ["Mon, 2 Nov, 2026", 1]]);
	});

	it("adds empty Today and Tomorrow rows when they are inside the range", () => {
		const groups = groupAppointmentsByDay([at("2026-11-02T05:00:00.000Z")], "Asia/Kolkata", { from: "2026-10-29", to: "2026-11-05", includeEmptyDays: true }, now);
		expect(groups.map((group) => [group.heading, group.appointments.length])).toEqual([["Today", 0], ["Tomorrow", 0], ["Mon, 2 Nov, 2026", 1]]);
	});

	it("leaves out an empty day that is outside the range", () => {
		const groups = groupAppointmentsByDay([at("2026-11-02T05:00:00.000Z")], "Asia/Kolkata", { from: "2026-10-31", to: "2026-11-05", includeEmptyDays: true }, now);
		expect(groups.map((group) => group.heading)).toEqual(["Mon, 2 Nov, 2026"]);
	});

	it("does not add empty days unless asked", () => {
		expect(groupAppointmentsByDay([at("2026-11-02T05:00:00.000Z")], "Asia/Kolkata", { from: "2026-10-29" }, now)).toHaveLength(1);
	});
});

describe("emptyAppointmentsMessage", () => {
	it("invites a first booking when nothing is filtered", () => {
		expect(emptyAppointmentsMessage({ from: "2026-10-29", to: "2026-10-29" }, true)).toMatch(/Nothing is booked yet/);
	});

	it("names the status and dates that were filtered", () => {
		expect(emptyAppointmentsMessage({ from: "2026-10-01", to: "2026-10-30", status: "no-show" }, false)).toMatch(/No no-show appointments from 1 Oct 2026 to 30 Oct 2026\./);
	});
});
