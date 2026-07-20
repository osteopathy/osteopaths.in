import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

export const serviceProviderSocialLinkTable = createTable("service_provider_social_link", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	platform: text("platform").notNull(),
	url: text("url").notNull(),
	sortOrder: integer("sort_order").notNull().default(0),
	...timestamps
});

export type ServiceProviderSocialLink = InferSelectModel<typeof serviceProviderSocialLinkTable>;

export const serviceProviderSocialLinkRelation = relations(serviceProviderSocialLinkTable, ({ one }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [serviceProviderSocialLinkTable.serviceProviderId],
		references: [serviceProviderTable.id]
	})
}));
