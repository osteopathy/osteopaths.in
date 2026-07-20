import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderClientFieldTable } from "./field";
import { relations, type InferSelectModel } from "drizzle-orm";

/** Options for select-based client fields. */
export const serviceProviderClientFieldOptionTable = createTable(
	"service_provider_client_field_option",
	{
		id,
		fieldId: text("field_id")
			.notNull()
			.references(() => serviceProviderClientFieldTable.id, { onDelete: "cascade" }),
		label: text("label").notNull(),
		value: text("value").notNull(),
		isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
		sortOrder: integer("sort_order").notNull().default(0),
		...timestamps
	},
	(table) => [
		index("service_provider_client_field_option_field_idx").on(table.fieldId),
		index("service_provider_client_field_option_value_idx").on(table.value)
	]
);

export type ServiceProviderClientFieldOption = InferSelectModel<
	typeof serviceProviderClientFieldOptionTable
>;

export const serviceProviderClientFieldOptionRelation = relations(
	serviceProviderClientFieldOptionTable,
	({ one }) => ({
		field: one(serviceProviderClientFieldTable, {
			fields: [serviceProviderClientFieldOptionTable.fieldId],
			references: [serviceProviderClientFieldTable.id]
		})
	})
);
