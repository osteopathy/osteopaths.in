import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { articleTable } from "./index";

/**
 * Article series - groups related articles together.
 * Global/cross-service - can contain articles from multiple services.
 * Like a book with chapters, or a course with lessons.
 */
export const articleSeriesTable = createTable("article_series", {
	id,
	/** URL-friendly slug */
	slug: text("slug").notNull().unique(),
	title: text("title").notNull(),
	description: text("description").notNull(),
	/** Cover image for the series */
	coverImage: text("cover_image"),
	/** Publishing status */
	status: text("status", {
		enum: ["draft", "published", "archived"]
	})
		.notNull()
		.default("draft"),
	/** Total articles in series - denormalized */
	articleCount: integer("article_count").notNull().default(0),
	...timestamps
});

export type ArticleSeries = InferSelectModel<typeof articleSeriesTable>;

export const articleSeriesRelation = relations(articleSeriesTable, ({ many }) => ({
	articles: many(articleTable)
}));
