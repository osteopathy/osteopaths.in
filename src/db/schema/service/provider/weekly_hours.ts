import { check, index, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { serviceProviderPracticeLocationTable } from "./location";
import { relations, sql, type InferSelectModel } from "drizzle-orm";

/** One recurring open interval on one weekday, in the provider's own timezone
 * (serviceProviderTable.timezone). Multiple rows per weekday support split
 * shifts (e.g. 09:00-13:00 and 16:00-20:00 both on Monday). */
export const serviceProviderWeeklyHoursTable = createTable(
	"service_provider_weekly_hours",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		locationId: text("location_id")
			.notNull()
			.references(() => serviceProviderPracticeLocationTable.id, { onDelete: "restrict" }),
		weekday: text("weekday", {
			enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
		}).notNull(),
		startTime: text("start_time").notNull(),
		endTime: text("end_time").notNull(),
		...timestamps
	},
	(table) => [
		index("service_provider_weekly_hours_provider_day_location_idx").on(
			table.serviceProviderId,
			table.weekday,
			table.locationId,
		),
		check(
			"service_provider_weekly_hours_valid_interval",
			sql`(CAST(substr(${table.startTime}, 1, instr(${table.startTime}, ':') - 1) AS integer) * 60
				+ CAST(substr(${table.startTime}, instr(${table.startTime}, ':') + 1) AS integer))
				<
				(CAST(substr(${table.endTime}, 1, instr(${table.endTime}, ':') - 1) AS integer) * 60
				+ CAST(substr(${table.endTime}, instr(${table.endTime}, ':') + 1) AS integer))`,
		),
	],
);

export type ServiceProviderWeeklyHours = InferSelectModel<typeof serviceProviderWeeklyHoursTable>;

export const serviceProviderWeeklyHoursRelation = relations(serviceProviderWeeklyHoursTable, ({ one }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderWeeklyHoursTable.serviceProviderId],
		references: [serviceProviderTable.id]
	}),
	location: one(serviceProviderPracticeLocationTable, {
		fields: [serviceProviderWeeklyHoursTable.locationId],
		references: [serviceProviderPracticeLocationTable.id]
	})
}));
