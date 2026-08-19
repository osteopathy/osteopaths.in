import { describe, expect, it, vi } from "vitest";
import {
	getTemporaryAuthEmail,
	isValidAuthPhone,
	verifyStaticOtp,
} from "./phone-auth";

describe("phone authentication", () => {
	it("accepts E.164 phone numbers", () => {
		expect(isValidAuthPhone("+919876543210")).toBe(true);
		expect(isValidAuthPhone("9876543210")).toBe(false);
		expect(isValidAuthPhone("+1")).toBe(false);
	});

	it("accepts only the temporary development OTP", () => {
		vi.stubEnv("MODE", "development");
		expect(verifyStaticOtp("123456")).toBe(true);
		expect(verifyStaticOtp("123457")).toBe(false);
	});

	it("rejects static OTP in production", () => {
		vi.stubEnv("MODE", "production");
		expect(() => verifyStaticOtp("123456")).toThrow("Static OTP is not available in production");
	});

	it("creates a stable temporary email for Better Auth", () => {
		expect(getTemporaryAuthEmail("+91 98765 43210")).toBe("919876543210@phone.local");
	});
});
