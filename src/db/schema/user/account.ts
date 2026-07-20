import { createTable, id, timestamps } from "../../utils"
import { relations, type InferSelectModel } from "drizzle-orm";
import { index, integer, text } from "drizzle-orm/sqlite-core";
import { userTable } from ".";

export const accountTable = createTable(
	"user_account",
	{
		id,
		accountId: text("account_id").notNull(),
		providerId: text("provider_id").notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => userTable.id, { onDelete: "cascade" }),
		accessToken: text("access_token"),
		refreshToken: text("refresh_token"),
		idToken: text("id_token"),
		accessTokenExpiresAt: integer("access_token_expires_at", {
			mode: "timestamp_ms",
		}),
		refreshTokenExpiresAt: integer("refresh_token_expires_at", {
			mode: "timestamp_ms",
		}),
		scope: text("scope"),
		password: text("password"),
		...timestamps
	},
	(table) => [index("account_userId_idx").on(table.userId)],
);

export type Account = InferSelectModel<typeof accountTable>;

export const accountRelations = relations(accountTable, ({ one }) => ({
	user: one(userTable, {
		fields: [accountTable.userId],
		references: [userTable.id],
	}),
}));
