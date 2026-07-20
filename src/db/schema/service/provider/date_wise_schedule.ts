import { relations, type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { integer, text } from "drizzle-orm/sqlite-core";
import { serviceProviderTable } from ".";
import { createTable, id, timestamps } from "../../../utils";

/**
 * A per-date exception to the recurring weekly hours, in the provider's own
 * timezone. Multiple rows per (serviceProviderId, date) support a split-shift
 * override; a date closed entirely is a single row with disabled=true and
 * null start/end. Presence of any row for a date means it overrides the
 * weekly template for that date — absence means the weekly template applies.
 */
export const serviceProviderDateWiseScheduleTable = createTable(
	"service_provider_date_wise_schedule",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		date: text("date").notNull(), // ISO "YYYY-MM-DD", provider-local calendar date
		startTime: text("start_time"),
		endTime: text("end_time"),
		disabled: integer("disabled", { mode: "boolean" }).notNull().default(false),
		...timestamps
	}
);

export type ServiceProviderDateWiseSchedule = InferSelectModel<
	typeof serviceProviderDateWiseScheduleTable
>;
export type InsertServiceProviderDateWiseSchedule = InferInsertModel<
	typeof serviceProviderDateWiseScheduleTable
>;

export const serviceProviderDateWiseScheduleRelation = relations(
	serviceProviderDateWiseScheduleTable,
	({ one }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderDateWiseScheduleTable.serviceProviderId],
			references: [serviceProviderTable.id]
		}),
	})
);
