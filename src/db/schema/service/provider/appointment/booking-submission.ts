import { text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../../utils";
import { serviceProviderTable } from "..";
import { serviceProviderAppointmentTable } from ".";

export const serviceProviderBookingSubmissionTable = createTable(
	"service_provider_booking_submission",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		idempotencyKey: text("idempotency_key").notNull(),
		appointmentId: text("appointment_id")
			.notNull()
			.references(() => serviceProviderAppointmentTable.id, { onDelete: "cascade" }),
		...timestamps,
	},
	(table) => [
		uniqueIndex("service_provider_booking_submission_key_unique").on(
			table.serviceProviderId,
			table.idempotencyKey,
		),
	],
);
