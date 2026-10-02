import { describe, expect, it } from "vitest";
import { buildActivityLog, type ActivityAppointment } from "./build";

const at = (iso: string) => new Date(iso);

function appointment(overrides: Partial<ActivityAppointment> = {}): ActivityAppointment {
	return {
		id: "a1",
		patientName: "Anjali Mehta",
		source: "platform_online",
		status: "requested",
		statusReason: null,
		startAt: at("2026-10-10T09:00:00Z"),
		createdAt: at("2026-10-01T08:00:00Z"),
		updatedAt: at("2026-10-01T08:00:00Z"),
		...overrides,
	};
}

describe("buildActivityLog", () => {
	it("shows a new online request once, as a booking request", () => {
		const entries = buildActivityLog([appointment()], []);
		expect(entries).toHaveLength(1);
		expect(entries[0]).toMatchObject({ kind: "request", title: "New booking request", detail: "Anjali Mehta" });
	});

	it("labels a provider-created Appointment as added", () => {
		expect(buildActivityLog([appointment({ source: "provider_offline", status: "confirmed" })], [])[0].title).toBe("Appointment added");
	});

	it("adds a status entry when the status moved on after creation", () => {
		const entries = buildActivityLog(
			[appointment({ status: "cancelled", statusReason: "Client unwell", updatedAt: at("2026-10-02T10:00:00Z") })],
			[],
		);
		expect(entries.map((entry) => entry.title)).toEqual(["Appointment cancelled", "New booking request"]);
		expect(entries[0].detail).toBe("Anjali Mehta · Client unwell");
	});

	it("does not treat an auto-confirmed booking as a later change", () => {
		const entries = buildActivityLog([appointment({ status: "confirmed", updatedAt: at("2026-10-01T08:00:01Z") })], []);
		expect(entries.map((entry) => entry.kind)).toEqual(["request"]);
	});

	it("includes changes that affected Appointments and sorts newest first", () => {
		const entries = buildActivityLog(
			[appointment()],
			[{ id: "x1", message: "A location edit affects 2 Appointments.", createdAt: at("2026-10-03T00:00:00Z") }],
		);
		expect(entries.map((entry) => entry.kind)).toEqual(["change", "request"]);
	});

	it("keeps only the most recent entries up to the limit", () => {
		const many = Array.from({ length: 5 }, (_, index) => appointment({ id: `a${index}`, createdAt: at(`2026-10-0${index + 1}T08:00:00Z`), updatedAt: at(`2026-10-0${index + 1}T08:00:00Z`) }));
		const entries = buildActivityLog(many, [], 3);
		expect(entries).toHaveLength(3);
		expect(entries[0].appointmentId).toBe("a4");
	});
});
