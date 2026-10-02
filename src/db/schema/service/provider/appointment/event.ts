import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../../utils";
import { serviceProviderTable } from "..";
import { serviceProviderAppointmentTable } from ".";

export const appointmentEventTypes = ["requested", "created", "status_changed", "rescheduled"] as const;
export type AppointmentEventType = (typeof appointmentEventTypes)[number];

/**
 * One thing that happened to an Appointment, recorded when it happens, so the
 * Activity log can show every request, status change and reschedule rather
 * than only the Appointment's latest state.
 */
export const serviceProviderAppointmentEventTable = createTable("service_provider_appointment_event", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	appointmentId: text("appointment_id")
		.notNull()
		.references(() => serviceProviderAppointmentTable.id, { onDelete: "cascade" }),
	type: text("type", { enum: appointmentEventTypes }).notNull(),
	/** The client's name when it happened, so the log reads the same if the Appointment is later edited. */
	patientName: text("patient_name").notNull(),
	fromStatus: text("from_status"),
	toStatus: text("to_status"),
	fromStartAt: integer("from_start_at", { mode: "timestamp_ms" }),
	toStartAt: integer("to_start_at", { mode: "timestamp_ms" }),
	reason: text("reason"),
	...timestamps,
});

export type ServiceProviderAppointmentEvent = typeof serviceProviderAppointmentEventTable.$inferSelect;
