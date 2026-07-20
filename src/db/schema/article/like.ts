import { text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { userTable } from "../user";
import { articleTable } from "./index";

/**
 * Article likes - tracks which users liked which articles.
 * One like per user per article.
 */
export const articleLikeTable = createTable("article_like", {
	id,
	articleId: text("article_id")
		.notNull()
		.references(() => articleTable.id, { onDelete: "cascade" }),
	userId: text("user_id")
		.notNull()
		.references(() => userTable.id, { onDelete: "cascade" }),
	...timestamps
});

export type ArticleLike = InferSelectModel<typeof articleLikeTable>;

export const articleLikeRelation = relations(articleLikeTable, ({ one }) => ({
	article: one(articleTable, {
		fields: [articleLikeTable.articleId],
		references: [articleTable.id]
	}),
	user: one(userTable, {
		fields: [articleLikeTable.userId],
		references: [userTable.id]
	})
}));
