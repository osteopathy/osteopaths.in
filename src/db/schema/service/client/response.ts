import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from "../provider";
import { serviceProviderClientTable } from "./index";
import { serviceProviderClientFieldTable } from "./field";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Client answers for provider-defined intake/history fields.
 * One row can hold typed values and/or selected option ids.
 */
export const serviceProviderClientResponseTable = createTable(
	"service_provider_client_response",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		clientId: text("client_id")
			.notNull()
			.references(() => serviceProviderClientTable.id, { onDelete: "cascade" }),
		fieldId: text("field_id")
			.notNull()
			.references(() => serviceProviderClientFieldTable.id, { onDelete: "cascade" }),
		selectedOptionIds: text("selected_option_ids", { mode: "json" })
			.$type<string[]>()
			.notNull()
			.default([]),
		valueText: text("value_text"),
		valueNumber: integer("value_number"),
		valueDate: text("value_date"),
		valueBoolean: integer("value_boolean", { mode: "boolean" }),
		note: text("note"),
		...timestamps
	},
	(table) => [
		index("service_provider_client_response_provider_idx").on(table.serviceProviderId),
		index("service_provider_client_response_client_idx").on(table.clientId),
		index("service_provider_client_response_field_idx").on(table.fieldId)
	]
);

export type ServiceProviderClientResponse = InferSelectModel<typeof serviceProviderClientResponseTable>;

export const serviceProviderClientResponseRelation = relations(
	serviceProviderClientResponseTable,
	({ one }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderClientResponseTable.serviceProviderId],
			references: [serviceProviderTable.id]
		}),
		client: one(serviceProviderClientTable, {
			fields: [serviceProviderClientResponseTable.clientId],
			references: [serviceProviderClientTable.id]
		}),
		field: one(serviceProviderClientFieldTable, {
			fields: [serviceProviderClientResponseTable.fieldId],
			references: [serviceProviderClientFieldTable.id]
		})
	})
);
