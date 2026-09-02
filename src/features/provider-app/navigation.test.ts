import { describe, expect, it } from "vitest";
import {
	DEFAULT_PROVIDER_APP_TABS,
	PHASE_ONE_PROVIDER_TAB_META,
	PHASE_ONE_PROVIDER_TABS,
	normalizeProviderAppTabs,
	providerAppStorageKey,
} from "./navigation";

describe("phase one provider navigation", () => {
	it("includes the Payments workspace alongside the core tabs", () => {
		expect(PHASE_ONE_PROVIDER_TABS).toContain("payments");
		expect(PHASE_ONE_PROVIDER_TAB_META.payments).toMatchObject({
			label: "Payments",
			to: "/osteopathy/payments",
		});
	});
});

describe("normalizeProviderAppTabs", () => {
	it("uses the three defaults when no value is stored", () => {
		expect(normalizeProviderAppTabs(null)).toEqual(DEFAULT_PROVIDER_APP_TABS);
	});

	it("keeps three distinct known tabs in their selected order", () => {
		expect(normalizeProviderAppTabs(["clients", "inbox", "articles"])).toEqual([
			"clients",
			"inbox",
			"articles",
		]);
	});

	it("falls back to defaults for duplicate, unknown, or incomplete tabs", () => {
		expect(normalizeProviderAppTabs(["clients", "clients", "unknown"])).toEqual(
			DEFAULT_PROVIDER_APP_TABS,
		);
		expect(normalizeProviderAppTabs(["clients"])).toEqual(
			DEFAULT_PROVIDER_APP_TABS,
		);
	});

	it("scopes stored preferences to the authenticated user", () => {
		expect(providerAppStorageKey("provider-a")).not.toBe(
			providerAppStorageKey("provider-b"),
		);
	});
});
