import { index, integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from "../provider";
import { relations, type InferSelectModel } from "drizzle-orm";

/**
 * Provider-defined profile/intake fields shown to clients.
 * Works for healthcare and non-healthcare services.
 */
export const serviceProviderClientFieldTable = createTable(
	"service_provider_client_field",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		key: text("key").notNull(),
		label: text("label").notNull(),
		helpText: text("help_text"),
		category: text("category", {
			enum: ["history", "goals", "preferences", "constraints", "logistics", "consent", "other"]
		})
			.notNull()
			.default("other"),
		inputType: text("input_type", {
			enum: ["single_select", "multi_select", "text", "long_text", "number", "date", "boolean"]
		})
			.notNull()
			.default("text"),
		isRequired: integer("is_required", { mode: "boolean" }).notNull().default(false),
		isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
		sortOrder: integer("sort_order").notNull().default(0),
		...timestamps
	},
	(table) => [
		index("service_provider_client_field_provider_idx").on(table.serviceProviderId),
		index("service_provider_client_field_key_idx").on(table.key),
		index("service_provider_client_field_category_idx").on(table.category)
	]
);

export type ServiceProviderClientField = InferSelectModel<typeof serviceProviderClientFieldTable>;

export const serviceProviderClientFieldRelation = relations(
	serviceProviderClientFieldTable,
	({ one }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [serviceProviderClientFieldTable.serviceProviderId],
			references: [serviceProviderTable.id]
		})
	})
);
