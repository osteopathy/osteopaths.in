import { relations, type InferSelectModel } from "drizzle-orm";
import { index, text } from "drizzle-orm/sqlite-core";
import { createTable, id, timestamps } from "../utils";
import { userTable } from "./user";

export const feedbackTable = createTable(
	"feedback",
	{
		id,
		userId: text("user_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		category: text("category", { enum: ["bug_report", "feature_request", "general_feedback"] }).notNull(),
		title: text("title").notNull(),
		description: text("description").notNull(),
		screenshotUrl: text("screenshot_url"),
		routePath: text("route_path").notNull(),
		routeContext: text("route_context"),
		...timestamps,
	},
	(table) => [
		index("feedback_user_created_idx").on(table.userId, table.createdAt),
		index("feedback_created_idx").on(table.createdAt),
	],
);

export type Feedback = InferSelectModel<typeof feedbackTable>;

export const feedbackRelation = relations(feedbackTable, ({ one }) => ({
	user: one(userTable, {
		fields: [feedbackTable.userId],
		references: [userTable.id],
	}),
}));
