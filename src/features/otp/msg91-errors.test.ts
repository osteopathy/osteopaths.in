import { describe, expect, it } from "vitest";
import { describeMsg91Failure, isVerifyLimitReached } from "./msg91-errors";

describe("describeMsg91Failure", () => {
	it("reads an Error, a string and an API response", () => {
		expect(describeMsg91Failure(new Error("boom"))).toEqual({ message: "boom", code: null });
		expect(describeMsg91Failure("nope")).toEqual({ message: "nope", code: null });
		expect(describeMsg91Failure({ message: "OTP not match", code: "401" })).toEqual({ message: "OTP not match", code: 401 });
	});

	it("reads a message and code nested under data", () => {
		expect(describeMsg91Failure({ data: { message: "Verify limit reached", code: 704 } })).toEqual({ message: "Verify limit reached", code: 704 });
	});

	it("gives nothing for values it cannot read", () => {
		expect(describeMsg91Failure(null)).toEqual({ message: null, code: null });
		expect(describeMsg91Failure(undefined)).toEqual({ message: null, code: null });
		expect(describeMsg91Failure({ code: "abc" })).toEqual({ message: null, code: null });
	});
});

describe("isVerifyLimitReached", () => {
	it("recognises MSG91's limit code and limit wording", () => {
		expect(isVerifyLimitReached({ message: null, code: 704 })).toBe(true);
		expect(isVerifyLimitReached({ message: "OTP verify limit reached", code: null })).toBe(true);
		expect(isVerifyLimitReached({ message: "Too many attempts", code: null })).toBe(true);
	});

	it("does not treat an ordinary wrong code as the limit", () => {
		expect(isVerifyLimitReached({ message: "OTP not match", code: 401 })).toBe(false);
		expect(isVerifyLimitReached({ message: null, code: null })).toBe(false);
	});
});
