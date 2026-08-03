import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../../utils";
import { serviceProviderAppointmentTable } from ".";

export const serviceProviderAppointmentDeliveryAttemptTable = createTable(
	"service_provider_appointment_delivery_attempt",
	{
		id,
		appointmentId: text("appointment_id")
			.notNull()
			.references(() => serviceProviderAppointmentTable.id, { onDelete: "cascade" }),
		channel: text("channel", { enum: ["provider_notification", "whatsapp"] }).notNull(),
		status: text("status", { enum: ["pending", "sent", "failed"] }).notNull().default("pending"),
		failureCategory: text("failure_category"),
		attemptCount: integer("attempt_count").notNull().default(0),
		...timestamps,
	},
);