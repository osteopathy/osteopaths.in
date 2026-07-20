import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceTable } from "../service";
import { articleTable } from "./index";

/**
 * Article-Service relationship - many-to-many.
 * Articles can be relevant to/published under multiple services.
 * 
 * Example: An article about "Mind-Body Connection" could be tagged under
 * both Osteopathy and Yoga services.
 */
export const articleServiceTable = createTable("article_service", {
	id,
	articleId: text("article_id")
		.notNull()
		.references(() => articleTable.id, { onDelete: "cascade" }),
	serviceId: text("service_id")
		.notNull()
		.references(() => serviceTable.id, { onDelete: "cascade" }),
	/** Is this the primary service for this article? (for categorization) */
	isPrimary: integer("is_primary", { mode: "boolean" }).notNull().default(false),
	/** Display order when article appears in service listings */
	displayOrder: integer("display_order").notNull().default(0),
	...timestamps
});

export type ArticleService = InferSelectModel<typeof articleServiceTable>;

export const articleServiceRelation = relations(articleServiceTable, ({ one }) => ({
	article: one(articleTable, {
		fields: [articleServiceTable.articleId],
		references: [articleTable.id]
	}),
	service: one(serviceTable, {
		fields: [articleServiceTable.serviceId],
		references: [serviceTable.id]
	})
}));
