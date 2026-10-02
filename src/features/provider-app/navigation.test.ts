import { describe, expect, it } from "vitest";
import { PHASE_ONE_PROVIDER_TAB_META, PHASE_ONE_PROVIDER_TABS } from "./navigation";

describe("phase one provider navigation", () => {
	it("includes the Payments workspace alongside the core tabs", () => {
		expect(PHASE_ONE_PROVIDER_TABS).toContain("payments");
		expect(PHASE_ONE_PROVIDER_TAB_META.payments).toMatchObject({
			label: "Payments",
			to: "/$service/payments",
		});
	});
});
