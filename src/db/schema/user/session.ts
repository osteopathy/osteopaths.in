import { createTable, id, timestamps } from "../../utils";
import { index, integer, text } from "drizzle-orm/sqlite-core";
import { userTable } from ".";
import { relations, type InferSelectModel } from "drizzle-orm";

export const userSessionTable = createTable(
	"user_session",
	{
		id,
		expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
		token: text("token").notNull().unique(),
		...timestamps,
		ipAddress: text("ip_address"),
		userAgent: text("user_agent"),
		userId: text("user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		/** Added by the better-auth `organization` plugin — which org/team is
		 * "current" for this session; both nullable since most sessions belong
		 * to no organization at all. */
		activeOrganizationId: text("active_organization_id"),
		activeTeamId: text("active_team_id"),
	},
	(table) => [index("session_userId_idx").on(table.userId)],
);

export type UserSession = InferSelectModel<typeof userSessionTable>;

export const userSessionRelation = relations(userSessionTable, ({ one }) => ({
	user: one(userTable, {
		fields: [userSessionTable.userId],
		references: [userTable.id]
	})
}));
