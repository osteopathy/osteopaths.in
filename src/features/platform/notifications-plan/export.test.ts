import { describe, expect, it } from "vitest";
import { NOTIFICATIONS } from "./data";
import { countsFor, defaultSelection, emailExport, jsonExport, normalizeSelection, whatsappExport } from "./export";

describe("selection", () => {
	it("starts with the first release on both channels", () => {
		const selection = defaultSelection();
		const first = NOTIFICATIONS.filter((n) => n.release1);
		expect(countsFor(selection)).toEqual({ included: first.length, whatsapp: first.length, email: first.length });
		expect(selection["patient-no-show"]).toEqual({ included: false, whatsapp: true, email: true });
	});

	it("keeps valid saved choices and ignores anything unknown or malformed", () => {
		const selection = normalizeSelection({
			"patient-no-show": { included: true, whatsapp: false },
			"does-not-exist": { included: true },
			"patient-booking-confirmed": "nonsense",
		});
		expect(selection["patient-no-show"]).toEqual({ included: true, whatsapp: false, email: true });
		expect(selection).not.toHaveProperty("does-not-exist");
		expect(selection["patient-booking-confirmed"]).toEqual(defaultSelection()["patient-booking-confirmed"]);
		expect(normalizeSelection(null)).toEqual(defaultSelection());
	});
});

describe("exports", () => {
	it("lists only included notifications on a channel that is switched on", () => {
		const selection = defaultSelection();
		selection["patient-booking-confirmed"].whatsapp = false;
		const whatsapp = whatsappExport(selection);
		expect(whatsapp).not.toContain("[patient-booking-confirmed]");
		expect(whatsapp).toContain("[patient-request-received]");
		expect(whatsapp).not.toContain("[patient-no-show]");
		expect(emailExport(selection)).toContain("[patient-booking-confirmed]");
	});

	it("puts the WhatsApp category and the email subject in the export", () => {
		const selection = defaultSelection();
		expect(whatsappExport(selection)).toMatch(/\[patient-request-received\] .* \(utility\)/);
		expect(emailExport(selection)).toContain("Subject: We have sent your request to {{provider_name}}");
	});

	it("produces JSON an implementer can read, with only the channels chosen", () => {
		const selection = defaultSelection();
		selection["patient-request-received"].email = false;
		const parsed = JSON.parse(jsonExport(selection)) as Array<Record<string, unknown>>;
		const item = parsed.find((entry) => entry.id === "patient-request-received")!;
		expect(item).toHaveProperty("whatsapp");
		expect(item).not.toHaveProperty("email");
		expect(parsed.every((entry) => typeof entry.trigger === "string" && Array.isArray(entry.variables))).toBe(true);
	});

	it("is empty when nothing is included", () => {
		const selection = defaultSelection();
		for (const choice of Object.values(selection)) choice.included = false;
		expect(whatsappExport(selection)).toBe("");
		expect(JSON.parse(jsonExport(selection))).toEqual([]);
	});

	it("includes the notes written about a message in the JSON, and only for included messages", () => {
		const selection = defaultSelection();
		const notes = { "patient-booking-confirmed": "Add the clinic map link.", "patient-no-show": "Not in release 1." };
		const parsed = JSON.parse(jsonExport(selection, notes)) as Array<Record<string, unknown>>;
		expect(parsed.find((entry) => entry.id === "patient-booking-confirmed")?.notes).toBe("Add the clinic map link.");
		expect(parsed.find((entry) => entry.id === "patient-no-show")).toBeUndefined();
		expect(parsed.find((entry) => entry.id === "patient-request-received")).not.toHaveProperty("notes");
	});

	it("says in the JSON who each message is about", () => {
		const parsed = JSON.parse(jsonExport(defaultSelection())) as Array<{ id: string; scope: string }>;
		expect(parsed.find((entry) => entry.id === "provider-agenda-today" || entry.id === "provider-requests-waiting")?.scope).toBe("person");
		expect(parsed.find((entry) => entry.id === "admin-application-waiting")?.scope).toBe("service-admins");
		expect(parsed.every((entry) => typeof entry.scope === "string")).toBe(true);
	});
});
