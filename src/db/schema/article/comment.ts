import { integer, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../../utils";
import { relations, type InferSelectModel } from "drizzle-orm";
import { userTable } from "../user";
import { articleTable } from "./index";

/**
 * Article comments - supports nested/threaded replies.
 * Comments can reply to other comments creating a tree structure.
 */
export const articleCommentTable = createTable("article_comment", {
	id,
	articleId: text("article_id")
		.notNull()
		.references(() => articleTable.id, { onDelete: "cascade" }),
	userId: text("user_id")
		.notNull()
		.references(() => userTable.id, { onDelete: "cascade" }),
	/** Parent comment ID for threaded replies (null for top-level comments) */
	parentId: text("parent_id").references(() => articleCommentTable.id, {
		onDelete: "cascade"
	}),
	/** Comment text content */
	content: text("content").notNull(),
	/** Whether this comment has been edited */
	isEdited: integer("is_edited", { mode: "boolean" }).notNull().default(false),
	/** Whether this comment is deleted (soft delete to preserve thread structure) */
	isDeleted: integer("is_deleted", { mode: "boolean" }).notNull().default(false),
	/** Number of direct replies to this comment */
	replyCount: integer("reply_count").notNull().default(0),
	/** Number of likes on this comment */
	likeCount: integer("like_count").notNull().default(0),
	...timestamps
});

export type ArticleComment = InferSelectModel<typeof articleCommentTable>;

export const articleCommentRelation = relations(articleCommentTable, ({ one, many }) => ({
	article: one(articleTable, {
		fields: [articleCommentTable.articleId],
		references: [articleTable.id]
	}),
	user: one(userTable, {
		fields: [articleCommentTable.userId],
		references: [userTable.id]
	}),
	parent: one(articleCommentTable, {
		fields: [articleCommentTable.parentId],
		references: [articleCommentTable.id],
		relationName: "comment_replies"
	}),
	replies: many(articleCommentTable, {
		relationName: "comment_replies"
	})
}));
