import { text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

/** One recurring open interval on one weekday, in the provider's own timezone
 * (serviceProviderTable.timezone). Multiple rows per weekday support split
 * shifts (e.g. 09:00-13:00 and 16:00-20:00 both on Monday). */
export const serviceProviderWeeklyHoursTable = createTable("service_provider_weekly_hours", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	weekday: text("weekday", {
		enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
	}).notNull(),
	startTime: text("start_time").notNull(),
	endTime: text("end_time").notNull(),
	...timestamps
});

export type ServiceProviderWeeklyHours = InferSelectModel<typeof serviceProviderWeeklyHoursTable>;

export const serviceProviderWeeklyHoursRelation = relations(serviceProviderWeeklyHoursTable, ({ one }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderWeeklyHoursTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
