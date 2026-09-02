import { describe, expect, it } from "vitest";
import { createPublicBookingFields, publicBookingSchema } from "./public-booking.form";

const offering = { id: "offering-1", name: "Initial consultation", durationMinutes: 45, price: 1200, isPriceSharedByProvider: false, currency: "INR" };

describe("public booking form", () => {
	it("requires an Offering in every booking submission", async () => {
		const result = await publicBookingSchema["~standard"].validate({
			providerUsername: "provider",
			name: "Client",
			phone: "9876543210",
			appointmentDate: "2026-08-10",
			startTime: "09:00",
			idempotencyKey: "submission",
		});

		expect("issues" in result && result.issues).toContainEqual(
			expect.objectContaining({ path: ["offeringId"] }),
		);
	});

	it("shows Practice location only for the multiple-location flow", () => {
		const availability = { dates: [{ value: "2026-08-10", label: "Mon, Aug 10", times: ["09:00"] }] };
		const locations = [{ id: "location-1", name: "Surat clinic", address: "1 Main St, Surat" }];

		expect(createPublicBookingFields([offering], availability).fields).not.toHaveProperty("locationId");
		expect(createPublicBookingFields([offering], availability, undefined, locations, undefined, true).fields.locationId).toMatchObject({
			label: "Practice location",
			required: true,
			items: [{ value: "location-1", label: "Surat clinic — 1 Main St, Surat" }],
		});
	});

	it("shows a provider-shared price without changing ordinary zero-priced offerings", () => {
		const fields = createPublicBookingFields([
			{ ...offering, price: 0, isPriceSharedByProvider: true },
			{ ...offering, id: "offering-2", price: 0 },
		]);

		expect(fields.fields.serviceId.items).toEqual([
			{ value: "offering-1", label: "Initial consultation - 45 min - Price shared by provider" },
			{ value: "offering-2", label: "Initial consultation - 45 min - ₹0.00" },
		]);
	});

	it("keeps date and time controls stable but unavailable while availability loads", () => {
		const fields = createPublicBookingFields([offering], { dates: [] }, undefined, [], undefined, false, true);

		expect(fields.fields.appointmentDate).toMatchObject({ disabled: true, loading: true });
		expect(fields.fields.startTime).toMatchObject({ disabled: true, loading: true });
	});
});
