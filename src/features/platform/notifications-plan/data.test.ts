import { describe, expect, it } from "vitest";
import { NOTIFICATIONS, VARIABLE_EXAMPLES, fillExamples, variablesIn } from "./data";

describe("notifications plan data", () => {
	it("has unique ids", () => {
		const ids = NOTIFICATIONS.map((notification) => notification.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("declares every variable its messages use, and each has an example", () => {
		for (const notification of NOTIFICATIONS) {
			const used = new Set([
				...variablesIn(notification.whatsapp.body),
				...variablesIn(notification.email.subject),
				...variablesIn(notification.email.body),
			]);
			for (const name of used) {
				expect(notification.variables, `${notification.id} uses {{${name}}} without declaring it`).toContain(name);
				expect(VARIABLE_EXAMPLES, `{{${name}}} has no example value`).toHaveProperty(name);
			}
			for (const declared of notification.variables) {
				expect(used.has(declared), `${notification.id} declares {{${declared}}} but never uses it`).toBe(true);
			}
		}
	});

	it("keeps the first release to exactly the must-have tier (decided 2026-10-03)", () => {
		for (const notification of NOTIFICATIONS) {
			expect(notification.release1, notification.id).toBe(notification.tier === "must");
		}
	});

	it("keeps WhatsApp templates within the 1024 character limit, and authentication templates link-free", () => {
		for (const notification of NOTIFICATIONS) {
			expect(notification.whatsapp.body.length, notification.id).toBeLessThanOrEqual(1024);
			if (notification.whatsapp.category === "authentication") {
				expect(notification.whatsapp.body, notification.id).not.toMatch(/https?:/);
			}
		}
	});

	it("covers all three audiences with both channels written", () => {
		for (const audience of ["patient", "provider", "admin"] as const) {
			expect(NOTIFICATIONS.some((notification) => notification.audience === audience)).toBe(true);
		}
		for (const notification of NOTIFICATIONS) {
			expect(notification.whatsapp.body.trim().length, notification.id).toBeGreaterThan(0);
			expect(notification.email.subject.trim().length, notification.id).toBeGreaterThan(0);
			expect(notification.email.body.trim().length, notification.id).toBeGreaterThan(0);
		}
	});

	it("fills examples and leaves unknown variables visible", () => {
		expect(fillExamples("Hi {{patient_name}}")).toBe("Hi Anjali Mehta");
		expect(fillExamples("Hi {{unknown_thing}}")).toBe("Hi {{unknown_thing}}");
	});

	describe("for people who work in several Services", () => {
		const text = (n: (typeof NOTIFICATIONS)[number]) => `${n.whatsapp.body}\n${n.email.subject}\n${n.email.body}`;

		it("gives every message a scope", () => {
			for (const notification of NOTIFICATIONS) {
				expect(["service", "person", "service-admins", "platform"], notification.id).toContain(notification.scope);
			}
		});

		it("never names a single Service in a message that is one per person", () => {
			for (const notification of NOTIFICATIONS.filter((n) => n.scope === "person")) {
				expect(text(notification), notification.id).not.toContain("{{service_name}}");
			}
		});

		it("lists the Services in the one-per-person digests", () => {
			for (const id of ["provider-requests-waiting", "provider-agenda-today", "provider-weekly-summary", "provider-inbox-digest"]) {
				const notification = NOTIFICATIONS.find((n) => n.id === id)!;
				expect(notification.scope).toBe("person");
				expect(text(notification), id).toContain("{{service_names}}");
			}
		});

		it("names the Service in the messages about one booking with one provider", () => {
			const ids = [
				"patient-request-received",
				"patient-booking-confirmed",
				"patient-request-declined",
				"patient-cancelled-by-provider",
				"patient-rescheduled",
				"patient-reminder-24h",
				"patient-booked-for-you",
				"provider-booking-request",
				"provider-booking-received",
				"provider-schedule-impact",
			];
			for (const id of ids) {
				const notification = NOTIFICATIONS.find((n) => n.id === id)!;
				expect(notification.scope, id).toBe("service");
				expect(notification.whatsapp.body, id).toContain("{{service_name}}");
				expect(notification.email.body, id).toContain("{{service_name}}");
			}
		});

		it("sends the application-waiting message to that Service's admins", () => {
			expect(NOTIFICATIONS.find((n) => n.id === "admin-application-waiting")?.scope).toBe("service-admins");
		});
	});
});
