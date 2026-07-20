import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

/** A license/certification/achievement a provider has uploaded for manual review. */
export const serviceProviderCredentialTable = createTable("service_provider_credential", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	title: text("title").notNull(),
	description: text("description"),
	issuerName: text("issuer_name").notNull(),
	issuerUrl: text("issuer_url"),
	validFrom: integer("valid_from", { mode: "timestamp_ms" }),
	validUntil: integer("valid_until", { mode: "timestamp_ms" }),
	evidenceUrl: text("evidence_url").notNull(),
	isPublic: integer("is_public", { mode: "boolean" }).notNull().default(true),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceProviderCredential = InferSelectModel<typeof serviceProviderCredentialTable>;

export const serviceProviderCredentialRelation = relations(serviceProviderCredentialTable, ({ one }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderCredentialTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
