import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { articleSeriesTable } from "./series";
import { articleLikeTable } from "./like";
import { articleCommentTable } from "./comment";
import { articleTagTable } from "./tag";
import { articleProviderTable } from "./provider";
import { articleServiceTable } from "./service";
import { articleOrganizationTable } from "./organization";

/**
 * Global articles - can be created by providers across multiple services
 * and organizations. No service-scoping - articles are universal content.
 * 
 * Authors/contributors linked via articleProviderTable (many-to-many).
 * Services/organizations linked via articleServiceTable/articleOrganizationTable.
 */
export const articleTable = createTable("article", {
	id,
	/** Optional series this article belongs to */
	seriesId: text("series_id").references(() => articleSeriesTable.id, {
		onDelete: "set null"
	}),
	/** Position within the series (if part of a series) */
	seriesOrder: integer("series_order"),
	/** URL-friendly slug for the article */
	slug: text("slug").notNull().unique(),
	title: text("title").notNull(),
	/** Short description for previews and SEO */
	excerpt: text("excerpt").notNull(),
	/** Main article content - can be markdown, HTML, or JSON (for rich editors) */
	content: text("content").notNull(),
	/** Format of the content field */
	contentType: text("content_type", {
		enum: ["markdown", "html", "json"]
	})
		.notNull()
		.default("markdown"),
	/** Cover/featured image URL */
	coverImage: text("cover_image"),
	/** Alt text for cover image */
	coverImageAlt: text("cover_image_alt"),
	/** Publishing status */
	status: text("status", {
		enum: ["draft", "published", "archived"]
	})
		.notNull()
		.default("draft"),
	/** When the article was published (null if still draft) */
	publishedAt: integer("published_at", { mode: "timestamp_ms" }),
	/** Estimated reading time in minutes */
	readingTimeMinutes: integer("reading_time_minutes"),
	/** Total view count */
	viewCount: integer("view_count").notNull().default(0),
	/** Total like count - denormalized for performance */
	likeCount: integer("like_count").notNull().default(0),
	/** Total comment count - denormalized for performance */
	commentCount: integer("comment_count").notNull().default(0),
	/** SEO meta description */
	metaDescription: text("meta_description"),
	/** SEO keywords (comma-separated or JSON array) */
	keywords: text("keywords"),
	/** Whether comments are enabled for this article */
	commentsEnabled: integer("comments_enabled", { mode: "boolean" })
		.notNull()
		.default(true),
	/** Featured/pinned article (shows at top of listings) */
	isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
	...timestamps
});

export type Article = InferSelectModel<typeof articleTable>;

export const articleRelation = relations(articleTable, ({ one, many }) => ({
	series: one(articleSeriesTable, {
		fields: [articleTable.seriesId],
		references: [articleSeriesTable.id]
	}),
	likes: many(articleLikeTable),
	comments: many(articleCommentTable),
	tags: many(articleTagTable),
	providers: many(articleProviderTable),
	services: many(articleServiceTable),
	organizations: many(articleOrganizationTable)
}));
