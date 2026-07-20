import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { serviceTable } from ".";
import { serviceProviderStatTable } from "./provider/stat";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * A headline-stat type predefined per vertical — e.g. Osteopathy defines
 * "Patients Treated", Painter defines "Paintings Sold", Musician defines
 * "Albums Published", Dancer defines "Performances". Providers within that
 * service then fill in a value for each (see `serviceProviderStatTable`),
 * instead of the profile table hardcoding vertical-specific column names.
 */
export const serviceStatDefinitionTable = createTable("service_stat_definition", {
	id,
	serviceId: text("service_id")
		.notNull()
		.references(() => serviceTable.id, { onDelete: "cascade" }),
	/** Stable slug used when writing a provider's value, e.g. "patients_treated". */
	key: text("key").notNull(),
	/** Display label, e.g. "Patients Treated". */
	label: text("label").notNull(),
	/** What this stat means, e.g. "Total number of patients treated to date." */
	description: text("description"),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceStatDefinition = InferSelectModel<typeof serviceStatDefinitionTable>;

export const serviceStatDefinitionRelation = relations(serviceStatDefinitionTable, ({ one, many }) => ({
	service: one(serviceTable, {
		fields: [serviceStatDefinitionTable.serviceId],
		references: [serviceTable.id]
	}),
	providerValues: many(serviceProviderStatTable)
}));
