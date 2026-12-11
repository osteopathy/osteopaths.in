import { describe, expect, it } from "vitest";
import { allowedBookingOrigins, bookingCorsHeaders, bookingErrorResponse } from "./public-booking-api";

const req = (origin?: string) => new Request("https://api.test/x", { headers: origin ? { origin } : {} });

describe("public booking API", () => {
	it("defaults to the q1b.dev origin", () => {
		expect(allowedBookingOrigins(undefined)).toEqual(["https://q1b.dev"]);
		expect(allowedBookingOrigins("https://a.test, https://b.test")).toEqual(["https://a.test", "https://b.test"]);
	});

	it("allows only listed origins", () => {
		expect(bookingCorsHeaders(req("https://q1b.dev"), ["https://q1b.dev"]).get("Access-Control-Allow-Origin")).toBe("https://q1b.dev");
		expect(bookingCorsHeaders(req("https://evil.test"), ["https://q1b.dev"]).get("Access-Control-Allow-Origin")).toBeNull();
		expect(bookingCorsHeaders(req(), ["https://q1b.dev"]).get("Access-Control-Allow-Origin")).toBeNull();
	});

	it("maps booking errors to HTTP statuses", async () => {
		const response = bookingErrorResponse(req(), Object.assign(new Error("That time is taken."), { name: "BookingError", code: "slot_unavailable" }));
		expect(response.status).toBe(409);
		expect(await response.json()).toEqual({ error: { code: "slot_unavailable", policyCode: null, message: "That time is taken." } });
		expect(bookingErrorResponse(req(), new Error("boom")).status).toBe(500);
	});
});
