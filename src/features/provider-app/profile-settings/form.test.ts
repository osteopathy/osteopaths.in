import { describe, expect, it } from "vitest";
import type { ProviderProfileSummary } from "#/features/osteopathy/types";
import { createAvailabilityFields } from "./form";
import type { ProviderLocationSettings } from "../locations/types";

describe("createAvailabilityFields", () => {
	it("defaults the daily booking cap to unlimited", () => {
		const fields = createAvailabilityFields({
			bookingPolicy: {
				maxAdvanceBookingDays: null,
				minimumBookingNoticeMinutes: 60,
				maxBookingsPerDay: null,
			},
			weeklyHours: [{ weekday: "Mon", startTime: "09:00", endTime: "17:00" }],
			opensAt: "09:00",
			closesAt: "17:00",
			workingDays: ["Mon"],
			timezone: "Asia/Kolkata",
		} as ProviderProfileSummary);

		expect((fields.maxBookingsPerDay as { defaultValue: string }).defaultValue).toBe("0");
	});

	it("adds location assignment to Simple, Detailed, and date-specific availability", () => {
		const profile = {
			bookingPolicy: {
				maxAdvanceBookingDays: null,
				minimumBookingNoticeMinutes: 60,
				maxBookingsPerDay: null,
			},
			weeklyHours: [{ weekday: "Mon", startTime: "09:00", endTime: "17:00" }],
			opensAt: "09:00",
			closesAt: "17:00",
			workingDays: ["Mon"],
			timezone: "Asia/Kolkata",
		} as ProviderProfileSummary;
		const settings = {
			mode: "multiple",
			locations: [
				{ id: "ahmedabad", name: "Ahmedabad", isActive: true, isPrimary: true },
				{ id: "surat", name: "Surat", isActive: true, isPrimary: false },
			],
			weeklyWindows: [
				{ weekday: "Mon", locationId: "ahmedabad", startTime: "09:00", endTime: "12:00" },
				{ weekday: "Mon", locationId: "surat", startTime: "14:00", endTime: "17:00" },
			],
			dateOverrides: [],
		} as ProviderLocationSettings;

		const fields = createAvailabilityFields(profile, settings);
		const simpleFields = (fields.simpleAvailability as { fields: Record<string, unknown> }).fields;
		const mondayField = ((fields.weekly as { fields: Record<string, unknown> }).fields.mon as {
			field: { fields: Record<string, unknown> };
		}).field.fields;

		expect(simpleFields.weekdayLocations).toBeDefined();
		expect(mondayField.locationId).toBeDefined();
		expect(fields.dateOverrides).toBeDefined();
	});

	it("shows only the primary Practice location schedule in Single-location mode", () => {
		const profile = {
			bookingPolicy: { maxAdvanceBookingDays: null, minimumBookingNoticeMinutes: 60, maxBookingsPerDay: null },
			weeklyHours: [],
			opensAt: "09:00",
			closesAt: "17:00",
			workingDays: ["Mon"],
			timezone: "Asia/Kolkata",
		} as ProviderProfileSummary;
		const settings = {
			mode: "single",
			locations: [
				{ id: "primary", name: "Primary", isActive: true, isPrimary: true },
				{ id: "preserved", name: "Preserved", isActive: true, isPrimary: false },
			],
			weeklyWindows: [
				{ weekday: "Mon", locationId: "primary", startTime: "09:00", endTime: "17:00" },
				{ weekday: "Tue", locationId: "preserved", startTime: "10:00", endTime: "16:00" },
			],
			dateOverrides: [],
		} as ProviderLocationSettings;

		const fields = createAvailabilityFields(profile, settings);
		const weeklyFields = (fields.weekly as { fields: Record<string, { defaultValue: unknown[] }> }).fields;

		expect(weeklyFields.mon.defaultValue).toHaveLength(1);
		expect(weeklyFields.tue.defaultValue).toHaveLength(0);
	});
});
