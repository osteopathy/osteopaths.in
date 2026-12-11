// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import Form from "#/components/form";
import { createAvailabilityFields } from "./form";
import { normalizeAvailabilityFormValues } from "./availability-form";
import { validateScheduleWindows } from "../locations/validation";

afterEach(cleanup);

const profile: any = {
	bookingPolicy: { maxAdvanceBookingDays: 30, minimumBookingNoticeMinutes: 60, maxBookingsPerDay: null },
	weeklyHours: ["Mon", "Tue", "Wed", "Thu", "Fri"].map((weekday) => ({ weekday, startTime: "09:00", endTime: "17:00" })),
	opensAt: "09:00", closesAt: "17:00", workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri"], timezone: "Asia/Kolkata",
};
const settings: any = {
	mode: "single",
	locations: [{ id: "loc1", name: "Primary", isActive: true, isPrimary: true }],
	weeklyWindows: profile.weeklyHours.map((w: any) => ({ ...w, locationId: "loc1" })),
	dateOverrides: [], offerings: [], impactAlerts: [],
};

describe("availability submit", () => {
	it("Simple mode submits default hours that pass schedule validation", async () => {
		let submitted: any = null;
		render(<Form fields={createAvailabilityFields(profile, settings)} onSubmit={async (v: any) => { submitted = v; }}>
			{(Render: any) => (<><Render /><button type="submit">Save</button></>)}
		</Form>);
		fireEvent.click(screen.getByText("Save"));
		await waitFor(() => expect(submitted).not.toBeNull());
		const n = normalizeAvailabilityFormValues(submitted, "loc1");
		expect(n.weeklyWindows).toHaveLength(5);
		expect(n.weeklyWindows.every((w) => w.startTime === "09:00" && w.endTime === "17:00")).toBe(true);
		expect(() => validateScheduleWindows(n.weeklyWindows, n.dateOverrides)).not.toThrow();
	});

	it("Detailed mode submits its hours too", async () => {
		let submitted: any = null;
		render(<Form fields={createAvailabilityFields(profile, settings)} onSubmit={async (v: any) => { submitted = v; }}>
			{(Render: any) => (<><Render /><button type="submit">Save</button></>)}
		</Form>);
		fireEvent.click(screen.getByRole("radio", { name: /detailed/i }));
		fireEvent.click(screen.getByText("Save"));
		await waitFor(() => expect(submitted).not.toBeNull());
		const n = normalizeAvailabilityFormValues(submitted, "loc1");
		expect(n.weeklyWindows.length).toBeGreaterThan(0);
		expect(() => validateScheduleWindows(n.weeklyWindows, n.dateOverrides)).not.toThrow();
	});
});
