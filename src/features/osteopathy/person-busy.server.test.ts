import { describe, expect, it, vi } from "vitest";
import { bookingPolicyViolation } from "./booking-domain";

vi.mock("#/db", () => ({ db: {} }));

import { loadBusyElsewhere, withBusyElsewhere } from "./person-busy.server";

const booked = {
	startAt: new Date("2026-08-11T04:15:00.000Z"),
	endAt: new Date("2026-08-11T05:00:00.000Z"),
	status: "confirmed" as const,
};

function fakeExecutor(otherProfileIds: string[]) {
	const findAppointments = vi.fn(async () => [booked]);
	return {
		executor: {
			query: {
				serviceProviderTable: { findMany: vi.fn(async () => otherProfileIds.map((id) => ({ id }))) },
				serviceProviderAppointmentTable: { findMany: findAppointments },
			},
		} as never,
		findAppointments,
	};
}

describe("loadBusyElsewhere", () => {
	it("returns the person's bookings through their other profiles, as times only", async () => {
		const { executor } = fakeExecutor(["profile-physio"]);
		const busy = await loadBusyElsewhere(executor, { id: "profile-osteo", userId: "person-1" });
		expect(busy).toEqual([booked]);
		expect(Object.keys(busy[0]).sort()).toEqual(["endAt", "startAt", "status"]);
	});

	it("skips the appointment query entirely for a person with one profile", async () => {
		const { executor, findAppointments } = fakeExecutor([]);
		expect(await loadBusyElsewhere(executor, { id: "profile-osteo", userId: "person-1" })).toEqual([]);
		expect(findAppointments).not.toHaveBeenCalled();
	});
});

describe("two Service profiles for one person", () => {
	it("removes a slot in one Service once the other is booked, and leaves it open before that", async () => {
		const candidate = {
			startAt: new Date("2026-08-11T04:00:00.000Z"),
			endAt: new Date("2026-08-11T04:30:00.000Z"),
		};
		const now = new Date("2026-08-10T04:00:00.000Z");
		const policy = { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 0, maxBookingsPerDay: null };

		const open = await withBusyElsewhere(fakeExecutor([]).executor, { id: "profile-osteo", userId: "person-1" }, policy);
		expect(bookingPolicyViolation(candidate, [], open, "Asia/Kolkata", now)).toBeNull();

		const taken = await withBusyElsewhere(fakeExecutor(["profile-physio"]).executor, { id: "profile-osteo", userId: "person-1" }, policy);
		expect(bookingPolicyViolation(candidate, [], taken, "Asia/Kolkata", now)).toBe("overlap");
	});
});
