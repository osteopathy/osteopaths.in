import { describe, expect, it } from "vitest";
import { addDefaultValues } from "#/components/form/helpers";
import { createPublicBookingFields } from "./public-booking.form";

const services = [{ id: "svc", name: "Consultation", durationMinutes: 45, price: 0, isPriceSharedByProvider: true, currency: "INR" }];
const availability = { timezone: "Asia/Calcutta", dates: [{ value: "2099-01-05", label: "Mon", times: ["09:00"] }, { value: "2099-01-06", label: "Tue", times: ["10:00"] }] };

describe("rebuilding the booking form when the date changes", () => {
	it("starts the new form with the name, phone, email and notes already typed", () => {
		const nextForm = createPublicBookingFields(services, availability, "2099-01-06");
		const kept = addDefaultValues(nextForm.fields, { name: "Asha Rao", phone: "+919876543210", email: "asha@example.com", notes: "Back pain" } as never) as unknown as Record<string, { defaultValue?: unknown }>;

		expect(kept.name.defaultValue).toBe("Asha Rao");
		expect(kept.phone.defaultValue).toBe("+919876543210");
		expect(kept.email.defaultValue).toBe("asha@example.com");
		expect(kept.notes.defaultValue).toBe("Back pain");
	});

	it("still starts the new date's own time", () => {
		const nextForm = createPublicBookingFields(services, availability, "2099-01-06");
		const kept = addDefaultValues(nextForm.fields, { name: "Asha Rao" } as never) as unknown as Record<string, { defaultValue?: unknown }>;
		expect(kept.appointmentDate.defaultValue).toBe("2099-01-06");
		expect(kept.startTime.defaultValue).toBe("10:00");
	});
});
