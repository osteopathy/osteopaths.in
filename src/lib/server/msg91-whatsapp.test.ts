import { afterEach, describe, expect, it, vi } from "vitest";
import {
	buildAppointmentTemplatePayload,
	sanitizeTemplateValue,
	sendAppointmentWhatsappNotification,
	toWhatsappRecipient,
	WhatsappSendError,
	type AppointmentWhatsappDetails,
} from "./msg91-whatsapp";

const details: AppointmentWhatsappDetails = {
	headerStatus: "requested",
	patientName: "Asha Rao",
	patientPhone: "918000000001",
	patientEmail: null,
	notes: "Back pain\nsince   Monday",
	serviceName: "Initial consultation",
	dateLabel: "Fri, 26 Sep 2026",
	startTimeLabel: "10:30 AM",
	statusLabel: "Requested",
	buttonPath: "osteopathy/appointments",
};

afterEach(() => {
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
});

describe("toWhatsappRecipient", () => {
	it("adds the India country code to a bare 10-digit number", () => {
		expect(toWhatsappRecipient("63678 02044")).toBe("916367802044");
	});
	it("keeps a number that already has a country code, dropping the +", () => {
		expect(toWhatsappRecipient("+91 63678 02044")).toBe("916367802044");
	});
	it("rejects empty and too-short numbers", () => {
		expect(toWhatsappRecipient("")).toBeNull();
		expect(toWhatsappRecipient(null)).toBeNull();
		expect(toWhatsappRecipient("12345")).toBeNull();
	});
});

describe("sanitizeTemplateValue", () => {
	it("collapses newlines and repeated spaces, which WhatsApp rejects", () => {
		expect(sanitizeTemplateValue("a\n\nb   c\td", "x")).toBe("a b c d");
	});
	it("falls back for empty values and truncates long ones", () => {
		expect(sanitizeTemplateValue("   ", "None")).toBe("None");
		expect(sanitizeTemplateValue(null, "None")).toBe("None");
		expect(sanitizeTemplateValue("y".repeat(500), "x", 10)).toHaveLength(10);
	});
});

describe("buildAppointmentTemplatePayload", () => {
	it("maps every template variable in order and never sends an empty value", () => {
		const payload = buildAppointmentTemplatePayload("918000000002", details);
		const target = payload.payload.template.to_and_components[0]!;
		expect(target.to).toEqual(["918000000002"]);
		const c = target.components;
		expect(c.header_1.value).toBe("requested");
		expect(c.body_1.value).toBe("Asha Rao");
		expect(c.body_2.value).toBe("918000000001");
		expect(c.body_3.value).toBe("Not provided");
		expect(c.body_4.value).toBe("Back pain since Monday");
		expect(c.body_5.value).toBe("Initial consultation");
		expect(c.body_6.value).toBe("Fri, 26 Sep 2026");
		expect(c.body_7.value).toBe("10:30 AM");
		expect(c.body_8.value).toBe("Requested");
		expect(c.button_1).toEqual({ subtype: "url", type: "text", value: "osteopathy/appointments" });
		for (const part of Object.values(c)) expect(part.value.length).toBeGreaterThan(0);
	});
});

describe("sendAppointmentWhatsappNotification", () => {
	it("fails as not_configured without an auth key", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "");
		await expect(sendAppointmentWhatsappNotification("6367802044", details)).rejects.toMatchObject({ category: "not_configured" });
	});

	it("fails as invalid_destination before any request for a bad number", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "key");
		const fetchMock = vi.fn();
		vi.stubGlobal("fetch", fetchMock);
		await expect(sendAppointmentWhatsappNotification("123", details)).rejects.toMatchObject({ category: "invalid_destination" });
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("posts the template with the authkey header and resolves on success", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "key");
		const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "success" }), { status: 200 }));
		vi.stubGlobal("fetch", fetchMock);
		await expect(sendAppointmentWhatsappNotification("6367802044", details)).resolves.toBeUndefined();
		const [url, init] = fetchMock.mock.calls[0]!;
		expect(url).toBe("https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/");
		expect(init.headers.authkey).toBe("key");
		expect(JSON.parse(init.body).payload.template.to_and_components[0].to).toEqual(["916367802044"]);
	});

	it("reports a rejected send with MSG91's message", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "key");
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "fail", message: "Template not approved" }), { status: 200 })));
		const error = await sendAppointmentWhatsappNotification("6367802044", details).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(WhatsappSendError);
		expect(error).toMatchObject({ category: "rejected", message: "Template not approved" });
	});

	it("reports a network failure", async () => {
		vi.stubEnv("MSG91_AUTH_KEY", "key");
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("boom")));
		await expect(sendAppointmentWhatsappNotification("6367802044", details)).rejects.toMatchObject({ category: "network" });
	});
});
