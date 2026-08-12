import { describe, expect, it } from "vitest";
import { publicBookingSetupState, resolvePublicBookingContact } from "./public-booking-setup";

describe("publicBookingSetupState", () => {
	it("identifies a provider with no configured Offering as a setup state", () => {
		expect(publicBookingSetupState([])).toBe("offerings_missing");
	});

	it("returns to normal booking when an Offering is added", () => {
		expect(publicBookingSetupState([{ id: "offering-1" }])).toBe("ready");
	});

	it("falls back to the primary location phone for setup-state contact", () => {
		expect(resolvePublicBookingContact({
			providerSupportPhone: null,
			primaryLocationSupportPhone: "+91 98765 43210",
			supportEmail: "practice@example.com",
		})).toEqual({
			supportPhone: "+91 98765 43210",
			supportEmail: "practice@example.com",
		});
	});
});
