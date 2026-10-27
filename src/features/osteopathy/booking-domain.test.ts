import { describe, expect, it } from "vitest";
import {
	bookingPolicyViolation,
	hasAppointmentOverlap,
	isWithinAvailability,
	isValidMinimumBookingNotice,
	normalizeBookingPhone,
	resolveBookingAvailabilityPage,
	resolveInitialAppointmentStatus,
	resolveProviderLocalDateTime,
} from "./booking-domain";

describe("booking domain", () => {
	it("normalizes phone presentation for provider-scoped matching", () => {
		expect(normalizeBookingPhone("+91 (98765) 43210")).toBe("919876543210");
	});

	it("only accepts minimum booking notices in 15-minute increments", () => {
		expect(isValidMinimumBookingNotice(0)).toBe(true);
		expect(isValidMinimumBookingNotice(15)).toBe(true);
		expect(isValidMinimumBookingNotice(30)).toBe(true);
		expect(isValidMinimumBookingNotice(1)).toBe(false);
		expect(isValidMinimumBookingNotice(20)).toBe(false);
	});

	it("continues unlimited booking availability beyond the initial page", () => {
		const firstPage = resolveBookingAvailabilityPage("2026-08-06", null);
		const nextPage = resolveBookingAvailabilityPage("2026-08-06", null, firstPage.nextStartDate ?? undefined);

		expect(firstPage.endDate).toBe("2026-11-03");
		expect(firstPage.nextStartDate).toBe("2026-11-04");
		expect(nextPage.startDate).toBe("2026-11-04");
		expect(nextPage.nextStartDate).not.toBeNull();
	});

	it("ends a limited booking range at the configured maximum advance", () => {
		expect(resolveBookingAvailabilityPage("2026-08-06", 30)).toMatchObject({
			endDate: "2026-09-05",
			nextStartDate: null,
		});
	});

	it("converts provider-local time to an instant", () => {
		const result = resolveProviderLocalDateTime("2026-08-10", "09:30", "Asia/Kolkata");
		expect(result.toISOString()).toBe("2026-08-10T04:00:00.000Z");
	});

	it("rejects a local time that does not round trip", () => {
		expect(() => resolveProviderLocalDateTime("2026-03-08", "02:30", "America/New_York")).toThrow(
			"does not exist",
		);
	});

	it("rejects an ambiguous local time during the autumn clock change", () => {
		expect(() => resolveProviderLocalDateTime("2026-11-01", "01:30", "America/New_York")).toThrow(
			"ambiguous",
		);
	});

	it("requires the buffered appointment to fit inside one availability interval", () => {
		const start = new Date("2026-08-10T04:00:00.000Z");
		const end = new Date("2026-08-10T04:30:00.000Z");
		expect(isWithinAvailability(start, end, [{ start: "09:00", end: "17:00" }], "Asia/Kolkata", 15, 15)).toBe(true);
		expect(isWithinAvailability(start, end, [{ start: "09:00", end: "09:45" }], "Asia/Kolkata", 15, 15)).toBe(false);
	});

	it("accepts availability times persisted without a leading zero", () => {
		const start = resolveProviderLocalDateTime("2026-08-10", "09:00", "Asia/Kolkata");
		const end = new Date(start.getTime() + 30 * 60_000);
		expect(isWithinAvailability(start, end, [{ start: "9:00", end: "18:00" }], "Asia/Kolkata", 0, 0)).toBe(true);
	});

	it("treats adjacent appointments as non-overlapping and active appointments as reserving time", () => {
		const candidate = { startAt: new Date("2026-08-10T04:30:00.000Z"), endAt: new Date("2026-08-10T05:00:00.000Z") };
		expect(hasAppointmentOverlap(candidate, [{ startAt: new Date("2026-08-10T04:00:00.000Z"), endAt: new Date("2026-08-10T04:30:00.000Z"), status: "confirmed" }])).toBe(false);
		expect(hasAppointmentOverlap(candidate, [{ startAt: new Date("2026-08-10T04:15:00.000Z"), endAt: new Date("2026-08-10T04:45:00.000Z"), status: "requested" }])).toBe(true);
		expect(hasAppointmentOverlap(candidate, [{ startAt: new Date("2026-08-10T04:15:00.000Z"), endAt: new Date("2026-08-10T04:45:00.000Z"), status: "cancelled" }])).toBe(false);
	});

	it("does not reserve time for every terminal appointment status", () => {
		const candidate = { startAt: new Date("2026-08-10T04:30:00.000Z"), endAt: new Date("2026-08-10T05:00:00.000Z") };
		for (const status of ["rejected", "withdrawn", "cancelled", "completed", "no-show"] as const) {
			expect(hasAppointmentOverlap(candidate, [{ startAt: new Date("2026-08-10T04:15:00.000Z"), endAt: new Date("2026-08-10T04:45:00.000Z"), status }])).toBe(false);
		}
	});

	it("keeps an appointment inside one split availability interval", () => {
		const start = new Date("2026-08-10T07:00:00.000Z");
		const end = new Date("2026-08-10T07:30:00.000Z");
		expect(isWithinAvailability(start, end, [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }], "Asia/Kolkata", 0, 0)).toBe(false);
		expect(isWithinAvailability(new Date("2026-08-10T08:30:00.000Z"), new Date("2026-08-10T09:00:00.000Z"), [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }], "Asia/Kolkata", 0, 0)).toBe(true);
	});

	it("resolves approval mode against repeat-client state", () => {
		expect(resolveInitialAppointmentStatus("auto_approve", false)).toBe("confirmed");
		expect(resolveInitialAppointmentStatus("manual_approval", true)).toBe("requested");
		expect(resolveInitialAppointmentStatus("smart_approval", false)).toBe("requested");
		expect(resolveInitialAppointmentStatus("smart_approval", true)).toBe("confirmed");
	});

	it("enforces optional advance, notice, and provider-local daily limits", () => {
		const now = new Date("2026-08-10T04:00:00.000Z");
		const candidate = {
			startAt: new Date("2026-08-11T04:00:00.000Z"),
			endAt: new Date("2026-08-11T04:30:00.000Z"),
		};
		const appointment = {
			startAt: new Date("2026-08-11T05:00:00.000Z"),
			endAt: new Date("2026-08-11T05:30:00.000Z"),
			status: "confirmed" as const,
		};

		expect(bookingPolicyViolation(candidate, [], { maxAdvanceBookingDays: 0, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: null }, "Asia/Kolkata", now)).toBe("maximum_advance");
		expect(bookingPolicyViolation(candidate, [], { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 24 * 60 + 1, maxBookingsPerDay: null }, "Asia/Kolkata", now)).toBe("minimum_notice");
		expect(bookingPolicyViolation(candidate, [appointment], { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: 1 }, "Asia/Kolkata", now)).toBe("daily_limit");
		expect(bookingPolicyViolation(candidate, [appointment], { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: null }, "Asia/Kolkata", now)).toBeNull();
	});

	describe("one person, one moment across Service profiles", () => {
		const now = new Date("2026-08-10T04:00:00.000Z");
		const policy = { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: 1 };
		const candidate = {
			startAt: new Date("2026-08-11T04:00:00.000Z"),
			endAt: new Date("2026-08-11T04:30:00.000Z"),
		};
		const bookedElsewhere = {
			startAt: new Date("2026-08-11T04:15:00.000Z"),
			endAt: new Date("2026-08-11T05:00:00.000Z"),
			status: "confirmed" as const,
		};

		it("blocks a slot the same person is booked into through another profile", () => {
			expect(bookingPolicyViolation(candidate, [], { ...policy, busyElsewhere: [bookedElsewhere] }, "Asia/Kolkata", now)).toBe("overlap");
		});

		it("does not block a slot that only touches the other booking, or a cancelled one", () => {
			const adjacent = { ...bookedElsewhere, startAt: candidate.endAt, endAt: new Date("2026-08-11T05:00:00.000Z") };
			expect(bookingPolicyViolation(candidate, [], { ...policy, busyElsewhere: [adjacent] }, "Asia/Kolkata", now)).toBeNull();
			expect(bookingPolicyViolation(candidate, [], { ...policy, busyElsewhere: [{ ...bookedElsewhere, status: "cancelled" }] }, "Asia/Kolkata", now)).toBeNull();
		});

		it("does not count the other profile's bookings toward this profile's daily cap", () => {
			const sameDayElsewhere = { ...bookedElsewhere, startAt: new Date("2026-08-11T09:00:00.000Z"), endAt: new Date("2026-08-11T09:30:00.000Z") };
			expect(bookingPolicyViolation(candidate, [], { ...policy, busyElsewhere: [sameDayElsewhere] }, "Asia/Kolkata", now)).toBeNull();
		});
	});

	describe("saving can never double-book a slot", () => {
		const policy = { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: null };
		const now = new Date("2026-08-01T00:00:00.000Z");
		const candidate = { startAt: new Date("2026-08-10T04:30:00.000Z"), endAt: new Date("2026-08-10T05:00:00.000Z") };
		const booked = (status: "requested" | "pending" | "accepted" | "confirmed" | "cancelled" | "completed", start: string, end: string) =>
			({ startAt: new Date(start), endAt: new Date(end), status });

		it.each(["requested", "pending", "accepted", "confirmed"] as const)("rejects a start inside a %s appointment", (status) => {
			expect(bookingPolicyViolation(candidate, [booked(status, "2026-08-10T04:15:00.000Z", "2026-08-10T04:45:00.000Z")], policy, "Asia/Kolkata", now)).toBe("overlap");
		});

		it("rejects the same slot exactly", () => {
			expect(bookingPolicyViolation(candidate, [booked("confirmed", "2026-08-10T04:30:00.000Z", "2026-08-10T05:00:00.000Z")], policy, "Asia/Kolkata", now)).toBe("overlap");
		});

		it("accepts back-to-back appointments and slots freed by cancellation or completion", () => {
			expect(bookingPolicyViolation(candidate, [booked("confirmed", "2026-08-10T04:00:00.000Z", "2026-08-10T04:30:00.000Z")], policy, "Asia/Kolkata", now)).toBeNull();
			expect(bookingPolicyViolation(candidate, [booked("cancelled", "2026-08-10T04:30:00.000Z", "2026-08-10T05:00:00.000Z")], policy, "Asia/Kolkata", now)).toBeNull();
			expect(bookingPolicyViolation(candidate, [booked("completed", "2026-08-10T04:30:00.000Z", "2026-08-10T05:00:00.000Z")], policy, "Asia/Kolkata", now)).toBeNull();
		});
	});
});
