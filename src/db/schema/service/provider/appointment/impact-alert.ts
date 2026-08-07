import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../../utils";
import { serviceProviderTable } from "..";

/** A durable, provider-only notice about an active Appointment affected by a configuration edit. */
export const serviceProviderAppointmentImpactAlertTable = createTable(
	"service_provider_appointment_impact_alert",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		source: text("source", { enum: ["location", "offering"] }).notNull(),
		message: text("message").notNull(),
		appointmentIds: text("appointment_ids", { mode: "json" }).$type<string[]>().notNull(),
		hasConflicts: integer("has_conflicts", { mode: "boolean" }).notNull().default(false),
		...timestamps,
	},
);
