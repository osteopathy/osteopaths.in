import { integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations, type InferSelectModel } from "drizzle-orm";
import { createTable, id, timestamps } from "../../../utils";
import { serviceProviderTable } from "./index";

export const providerPageContentRevisionTable = createTable(
	"service_provider_page_content_revision",
	{
		id,
		serviceProviderId: text("service_provider_id")
			.notNull()
			.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
		revisionNumber: integer("revision_number").notNull(),
		about: text("about").notNull().default(""),
		approach: text("approach").notNull().default(""),
		faqs: text("faqs", { mode: "json" }).$type<ProviderPageFaq[]>().notNull().default([]),
		...timestamps,
	},
	(table) => [
		uniqueIndex("service_provider_page_content_revision_number_unique").on(
			table.serviceProviderId,
			table.revisionNumber,
		),
	],
);

export const providerPageContentTable = createTable("service_provider_page_content", {
	id,
	serviceProviderId: text("service_provider_id")
		.notNull()
		.unique()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	liveRevisionId: text("live_revision_id").references(
		() => providerPageContentRevisionTable.id,
		{ onDelete: "restrict" },
	),
	...timestamps,
});

export type ProviderPageFaq = {
	question: string;
	answer: string;
};

export type ProviderPageContentRevision = InferSelectModel<
	typeof providerPageContentRevisionTable
>;
export type ProviderPageContent = InferSelectModel<typeof providerPageContentTable>;

export const providerPageContentRelation = relations(providerPageContentTable, ({ one, many }) => ({
	serviceProvider: one(serviceProviderTable, {
		fields: [providerPageContentTable.serviceProviderId],
		references: [serviceProviderTable.id],
	}),
	liveRevision: one(providerPageContentRevisionTable, {
		fields: [providerPageContentTable.liveRevisionId],
		references: [providerPageContentRevisionTable.id],
	}),
	revisions: many(providerPageContentRevisionTable),
}));

export const providerPageContentRevisionRelation = relations(
	providerPageContentRevisionTable,
	({ one }) => ({
		serviceProvider: one(serviceProviderTable, {
			fields: [providerPageContentRevisionTable.serviceProviderId],
			references: [serviceProviderTable.id],
		}),
		pageContent: one(providerPageContentTable, {
			fields: [providerPageContentRevisionTable.serviceProviderId],
			references: [providerPageContentTable.serviceProviderId],
		}),
	}),
);
