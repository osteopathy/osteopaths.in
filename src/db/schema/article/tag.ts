import { text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { articleTable } from "./index";

/**
 * Global tags/categories for articles.
 * Cross-service - enables discovery across all content.
 */
export const tagTable = createTable("tag", {
	id,
	/** URL-friendly slug */
	slug: text("slug").notNull().unique(),
	name: text("name").notNull(),
	description: text("description"),
	/** Color for UI display (hex code) */
	color: text("color"),
	...timestamps
});

export type Tag = InferSelectModel<typeof tagTable>;

export const tagRelation = relations(tagTable, ({ many }) => ({
	articles: many(articleTagTable)
}));

/**
 * Junction table for the many-to-many relationship between articles and tags.
 */
export const articleTagTable = createTable("article_tag", {
	id,
	articleId: text("article_id")
		.notNull()
		.references(() => articleTable.id, { onDelete: "cascade" }),
	tagId: text("tag_id")
		.notNull()
		.references(() => tagTable.id, { onDelete: "cascade" }),
	...timestamps
});

export type ArticleTag = InferSelectModel<typeof articleTagTable>;

export const articleTagRelation = relations(articleTagTable, ({ one }) => ({
	article: one(articleTable, {
		fields: [articleTagTable.articleId],
		references: [articleTable.id]
	}),
	tag: one(tagTable, {
		fields: [articleTagTable.tagId],
		references: [tagTable.id]
	})
}));
