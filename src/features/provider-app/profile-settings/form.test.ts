import { describe, expect, it } from "vitest";
import type { ProviderProfileSummary } from "#/features/osteopathy/types";
import { createAppointmentBookingFields, createAvailabilityFields } from "./form";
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

describe("createAppointmentBookingFields", () => {
	const field = (profile: Partial<ProviderProfileSummary>, name: string) =>
		(createAppointmentBookingFields({ bookingVerificationMode: "no_otp", ...profile } as ProviderProfileSummary) as unknown as Record<string, { defaultValue?: unknown; items?: Array<{ value: string }>; disabled?: boolean }>)[name];

	it("defaults to platform recording and keeps the WhatsApp handoff options", () => {
		const delivery = field({ bookingDeliveryMode: "platform" }, "bookingDeliveryMode");
		expect(delivery.defaultValue).toBe("platform");
		expect(delivery.items?.map((item) => item.value)).toEqual(["platform", "wa_redirect", "both"]);
		expect(delivery.disabled).toBeUndefined();
	});

	it("keeps the mode a provider already chose", () => {
		for (const bookingDeliveryMode of ["platform", "wa_redirect", "both"] as const) {
			expect(field({ bookingDeliveryMode }, "bookingDeliveryMode").defaultValue).toBe(bookingDeliveryMode);
		}
	});

	it("offers only the notification channels that are sent today", () => {
		expect(field({ notifyVia: "whatsapp" }, "notifyVia").items?.map((item) => item.value)).toEqual(["whatsapp", "none"]);
	});

	it("keeps WhatsApp when it was chosen and reads an unsupported channel as none", () => {
		expect(field({ notifyVia: "whatsapp" }, "notifyVia").defaultValue).toBe("whatsapp");
		expect(field({ notifyVia: "sms" }, "notifyVia").defaultValue).toBe("none");
		expect(field({ notifyVia: "email" }, "notifyVia").defaultValue).toBe("none");
	});

	it("says plainly which number the notifications go to", () => {
		const number = field({}, "whatsappNumber") as unknown as { label: string; description: string };
		expect(number.label).toMatch(/for booking notifications/i);
		expect(number.description).toMatch(/Each new booking is sent to this number on WhatsApp/);
		expect(number.description).toMatch(/support phone/);
		expect((field({}, "notifyVia") as unknown as { description: string }).description).toMatch(/WhatsApp number below/);
	});

	it("starts the WhatsApp number from the saved number, then the support phone", () => {
		expect(field({ whatsappNumber: "+919876543210", supportPhone: "+911111111111" }, "whatsappNumber").defaultValue).toBe("+919876543210");
		expect(field({ whatsappNumber: null, supportPhone: "+911111111111" }, "whatsappNumber").defaultValue).toBe("+911111111111");
	});
});
