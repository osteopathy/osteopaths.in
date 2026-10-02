import { describe, expect, it } from "vitest";
import { PHASE_ONE_PROVIDER_TAB_META, PHASE_ONE_PROVIDER_TABS } from "./navigation";

describe("provider navigation", () => {
	it("has exactly Appointments, Clients, Inbox and Settings, with no Home or Payments tab", () => {
		expect(PHASE_ONE_PROVIDER_TABS).toEqual(["appointments", "clients", "inbox", "settings"]);
	});

	it("points each tab at its own route", () => {
		expect(PHASE_ONE_PROVIDER_TAB_META.settings).toMatchObject({ label: "Settings", to: "/$service/settings" });
		expect(PHASE_ONE_PROVIDER_TAB_META.inbox).toMatchObject({ label: "Inbox", to: "/$service/inbox" });
	});
});
