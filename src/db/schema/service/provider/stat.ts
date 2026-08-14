import { text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { serviceStatDefinitionTable } from "../stat_definition";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A provider's value for one of their vertical's predefined stat types
 * (see `serviceStatDefinitionTable`) — e.g. "500+" for Patients Treated.
 * Kept as free text rather than a number since providers commonly write
 * "500+" / "8 years" rather than a bare integer. */
export const serviceProviderStatTable = createTable("service_provider_stat", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	statDefinitionId: text("stat_definition_id")
		.notNull()
		.references(() => serviceStatDefinitionTable.id, { onDelete: "cascade" }),
	value: text("value").notNull(),
	/** Optional provider elaboration on this value, e.g. "500+ since opening in 2015". */
	description: text("description"),
	...timestamps
}, (table) => [
	uniqueIndex("service_provider_stat_definition_unique").on(table.serviceProviderId, table.statDefinitionId),
]);

export type ServiceProviderStat = InferSelectModel<typeof serviceProviderStatTable>;

export const serviceProviderStatRelation = relations(serviceProviderStatTable, ({ one }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderStatTable.serviceProviderId],
		references: [serviceProviderTable.id]
	}),
	statDefinition: one(serviceStatDefinitionTable, {
		fields: [serviceProviderStatTable.statDefinitionId],
		references: [serviceStatDefinitionTable.id]
	})
}));
