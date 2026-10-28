import { describe, expect, it } from "vitest";
import { bookingConfirmationTitle, bookingDetailRows } from "./public-booking-result";

const appointment = { id: "UKCJZOAXRH", status: "confirmed", startAt: new Date("2026-10-28T06:30:00.000Z"), endAt: new Date("2026-10-28T07:15:00.000Z") };

describe("bookingConfirmationTitle", () => {
	it("says booked once the appointment is confirmed", () => {
		expect(bookingConfirmationTitle({ mode: "platform", appointment }, false)).toBe("Your appointment is booked");
	});

	it("says the request was received while it still needs the provider's answer", () => {
		for (const status of ["requested", "pending", "accepted"]) {
			expect(bookingConfirmationTitle({ mode: "platform", appointment: { status } }, false)).toBe("Appointment request received");
		}
	});

	it("keeps the WhatsApp handoff titles", () => {
		expect(bookingConfirmationTitle({ mode: "wa_redirect", appointment: null }, false)).toBe("Continue to WhatsApp");
		expect(bookingConfirmationTitle({ mode: "wa_redirect", appointment: null }, true)).toBe("Request sent on WhatsApp");
	});
});

describe("bookingDetailRows", () => {
	const details = { offeringName: "Initial consultation", durationMinutes: 45, location: { name: "Primary location", address: "12 Clinic Road, Jaipur" } };

	it("lists the offering, duration, date, time, place and reference, each once", () => {
		const rows = bookingDetailRows(appointment, details, "Asia/Calcutta");
		expect(rows).toEqual([
			["Offering", "Initial consultation"],
			["Duration", "45 minutes"],
			["Date", "Wednesday, 28 October 2026"],
			["Time", "12:00 pm – 12:45 pm"],
			["Where", "Primary location, 12 Clinic Road, Jaipur"],
			["Reference", "UKCJZOAXRH"],
		]);
	});

	it("leaves out what is not known and still shows when and the reference", () => {
		const labels = bookingDetailRows(appointment, null, "Asia/Calcutta").map(([label]) => label);
		expect(labels).toEqual(["Date", "Time", "Reference"]);
	});

	it("reads a time that arrives as text", () => {
		const rows = bookingDetailRows({ ...appointment, startAt: "2026-10-28T06:30:00.000Z", endAt: "2026-10-28T07:15:00.000Z" }, null, "Asia/Calcutta");
		expect(rows.find(([label]) => label === "Time")?.[1]).toBe("12:00 pm – 12:45 pm");
	});
});
