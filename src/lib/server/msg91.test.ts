import { afterEach, describe, expect, it, vi } from "vitest";
import { MSG91_VERIFY_ACCESS_TOKEN_URL, getMsg91WidgetConfig, verifyMsg91AccessToken } from "./msg91";

function mockFetchResponse(body: unknown, ok = true) {
	return vi.fn().mockResolvedValue({
		ok,
		json: () => Promise.resolve(body),
	} as Response);
}

describe("getMsg91WidgetConfig", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("returns the configured widget credentials", () => {
		vi.stubEnv("MSG91_WIDGET_ID", "widget-123");
		vi.stubEnv("MSG91_TOKEN_AUTH", "token-abc");
		expect(getMsg91WidgetConfig()).toEqual({ widgetId: "widget-123", tokenAuth: "token-abc" });
	});

	it("throws when the widget id is missing", () => {
		vi.stubEnv("MSG91_WIDGET_ID", "");
		vi.stubEnv("MSG91_TOKEN_AUTH", "token-abc");
		expect(() => getMsg91WidgetConfig()).toThrow("MSG91 widget credentials are not configured");
	});
});

describe("verifyMsg91AccessToken", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("resolves the verified phone number for a confirmed token", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "server-authkey");
		const fetchMock = mockFetchResponse({ type: "success", message: "919999999999" });
		vi.stubGlobal("fetch", fetchMock);

		const result = await verifyMsg91AccessToken("widget-access-token");

		expect(result).toEqual({ phone: "919999999999" });
		expect(fetchMock).toHaveBeenCalledWith(
			MSG91_VERIFY_ACCESS_TOKEN_URL,
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({ authkey: "server-authkey", "access-token": "widget-access-token" }),
			}),
		);
	});

	it("throws for a rejected/invalid token", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "server-authkey");
		vi.stubGlobal("fetch", mockFetchResponse({ type: "error", message: "Invalid access-token" }, false));

		await expect(verifyMsg91AccessToken("bad-token")).rejects.toThrow("Invalid access-token");
	});

	it("throws when the server auth key is not configured", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "");
		await expect(verifyMsg91AccessToken("some-token")).rejects.toThrow("MSG91 server auth key is not configured");
	});
});
