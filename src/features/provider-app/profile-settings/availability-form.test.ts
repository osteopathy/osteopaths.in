import { describe, expect, it } from "vitest";
import { normalizeAvailabilityFormValues } from "./availability-form";

describe("normalizeAvailabilityFormValues", () => {
	it("creates one location-aware Schedule window per selected weekday in Simple mode", () => {
		expect(normalizeAvailabilityFormValues({
			availabilityMode: "simple",
			timezone: "Asia/Kolkata",
			simpleAvailability: {
				gp: { opensAt: "09:00", closesAt: "17:00" },
				workingDays: ["Mon", "Tue"],
				weekdayLocations: {
					mon: "ahmedabad",
					tue: "vadodara",
				},
			},
			maxAdvanceBookingDays: 30,
			minBookingNoticeMinutes: 60,
			maxBookingsPerDay: "0",
			dateOverrides: [],
		})).toMatchObject({
			weeklyWindows: [
				{ weekday: "Mon", locationId: "ahmedabad", startTime: "09:00", endTime: "17:00" },
				{ weekday: "Tue", locationId: "vadodara", startTime: "09:00", endTime: "17:00" },
			],
			dateOverrides: [],
		});
	});

	it("normalizes a whole-day closure as provider-wide", () => {
		expect(normalizeAvailabilityFormValues({
			availabilityMode: "weekly",
			timezone: "Asia/Kolkata",
			weekly: {
				monday: [],
				mon: [{ locationId: "clinic", gp: { startTime: "09:00", endTime: "17:00" } }],
			},
			dateOverrides: [{
				date: new Date(2026, 7, 15),
				locationId: "clinic",
				disabled: true,
				startTime: "09:00",
				endTime: "17:00",
			}],
			maxAdvanceBookingDays: 30,
			minBookingNoticeMinutes: 60,
			maxBookingsPerDay: "0",
		})).toMatchObject({
			dateOverrides: [{
				date: "2026-08-15",
				locationId: "",
				disabled: true,
				startTime: null,
				endTime: null,
			}],
		});
	});
});
