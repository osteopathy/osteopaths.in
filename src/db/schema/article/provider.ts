import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { serviceProviderTable } from "../service/provider";
import { articleTable } from "./index";

/**
 * Article authors/contributors - many-to-many relationship.
 * Providers from ANY service can collaborate on articles.
 * Replaces the old authorId + co_author pattern with a unified approach.
 */
export const articleProviderTable = createTable("article_provider", {
	id,
	articleId: text("article_id")
		.notNull()
		.references(() => articleTable.id, { onDelete: "cascade" }),
	providerId: text("provider_id")
		.notNull()
		.references(() => serviceProviderTable.id, { onDelete: "cascade" }),
	/** Role of the provider (e.g., "Author", "Co-Author", "Editor", "Researcher", "Contributor") */
	role: text("role").notNull().default("Author"),
	/** Is this provider a primary author (vs contributor)? Multiple primary authors allowed. */
	isPrimary: integer("is_primary", { mode: "boolean" }).notNull().default(false),
	/** Order in which authors are displayed */
	displayOrder: integer("display_order").notNull().default(0),
	...timestamps
});

export type ArticleProvider = InferSelectModel<typeof articleProviderTable>;

export const articleProviderRelation = relations(articleProviderTable, ({ one }) => ({
	article: one(articleTable, {
		fields: [articleProviderTable.articleId],
		references: [articleTable.id]
	}),
	provider: one(serviceProviderTable, {
		fields: [articleProviderTable.providerId],
		references: [serviceProviderTable.id]
	})
}));
