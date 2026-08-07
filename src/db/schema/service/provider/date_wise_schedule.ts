import { relations, sql, type InferInsertModel, type InferSelectModel } from "drizzle-orm";
import { check, index, integer, text } from "drizzle-orm/sqlite-core";
import { serviceProviderTable } from ".";
import { serviceProviderPracticeLocationTable } from "./location";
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
		/** Null only for a provider-wide whole-day closure. */
		locationId: text("location_id").references(() => serviceProviderPracticeLocationTable.id, {
			onDelete: "restrict"
		}),
		date: text("date").notNull(), // ISO "YYYY-MM-DD", provider-local calendar date
		startTime: text("start_time"),
		endTime: text("end_time"),
		disabled: integer("disabled", { mode: "boolean" }).notNull().default(false),
		...timestamps
	},
	(table) => [
		index("service_provider_date_schedule_provider_date_location_idx").on(
			table.serviceProviderId,
			table.date,
			table.locationId,
		),
		check(
			"service_provider_date_schedule_valid_window",
			sql`(${table.disabled} = true AND ${table.locationId} IS NULL AND ${table.startTime} IS NULL AND ${table.endTime} IS NULL)
				OR (${table.disabled} = false
					AND ${table.locationId} IS NOT NULL
					AND ${table.startTime} IS NOT NULL
					AND ${table.endTime} IS NOT NULL
					AND (CAST(substr(${table.startTime}, 1, instr(${table.startTime}, ':') - 1) AS integer) * 60
						+ CAST(substr(${table.startTime}, instr(${table.startTime}, ':') + 1) AS integer))
						<
						(CAST(substr(${table.endTime}, 1, instr(${table.endTime}, ':') - 1) AS integer) * 60
						+ CAST(substr(${table.endTime}, instr(${table.endTime}, ':') + 1) AS integer)))`,
		),
	]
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
		location: one(serviceProviderPracticeLocationTable, {
			fields: [serviceProviderDateWiseScheduleTable.locationId],
			references: [serviceProviderPracticeLocationTable.id]
		})
	})
);
