import { describe, expect, it } from "vitest";
import { getRazorpayRouteEnvironment } from "./razorpay-connection-environment";

describe("Razorpay Route connection controls", () => {
	it("defaults to test environment and only selects live explicitly", () => {
		expect(getRazorpayRouteEnvironment({})).toBe("test");
		expect(getRazorpayRouteEnvironment({ RAZORPAY_ENVIRONMENT: "test" })).toBe("test");
		expect(getRazorpayRouteEnvironment({ RAZORPAY_ENVIRONMENT: "live" })).toBe("live");
		expect(getRazorpayRouteEnvironment({ RAZORPAY_ENVIRONMENT: "production" })).toBe("test");
	});

	it("does not allow an arbitrary environment value to select live credentials", () => {
		expect(getRazorpayRouteEnvironment({ RAZORPAY_ENVIRONMENT: "LIVE " })).toBe("test");
	});
});
