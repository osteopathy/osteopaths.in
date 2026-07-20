import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { serviceSpecializationTable } from "../specialization";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A specialization a provider claims from their vertical's predefined list
 * (see `serviceSpecializationTable`) — a pure membership row, no value. */
export const serviceProviderSpecializationTable = createTable("service_provider_specialization", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	specializationId: text("specialization_id")
		.notNull()
		.references(() => serviceSpecializationTable.id, { onDelete: "cascade" }),
	/** Optional provider elaboration, e.g. "Advanced certification, 5 years focused practice". */
	description: text("description"),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceProviderSpecialization = InferSelectModel<
	typeof serviceProviderSpecializationTable
>;

export const serviceProviderSpecializationRelation = relations(
	serviceProviderSpecializationTable,
	({ one }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderSpecializationTable.serviceProviderId],
			references: [serviceProviderTable.id]
		}),
		specialization: one(serviceSpecializationTable, {
			fields: [serviceProviderSpecializationTable.specializationId],
			references: [serviceSpecializationTable.id]
		})
	})
);
