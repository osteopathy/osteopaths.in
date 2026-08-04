import { relations, sql, type InferSelectModel } from "drizzle-orm";
import { check, index, integer, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { userTable } from "./user";
import { createTable, id, timestamps } from "../utils";

export const connectionTable = createTable(
	"connection",
	{
		id,
		userAId: text("user_a_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		userBId: text("user_b_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		...timestamps,
	},
	(table) => [
		check("connection_distinct_users_check", sql`${table.userAId} <> ${table.userBId}`),
		uniqueIndex("connection_pair_idx").on(table.userAId, table.userBId),
		index("connection_user_a_idx").on(table.userAId),
		index("connection_user_b_idx").on(table.userBId),
	],
);

export const conversationTable = createTable(
	"conversation",
	{
		id,
		connectionId: text("connection_id")
			.notNull()
			.references(() => connectionTable.id, { onDelete: "cascade" }),
		...timestamps,
	},
	(table) => [uniqueIndex("conversation_connection_idx").on(table.connectionId)],
);

export const conversationMessageTable = createTable(
	"conversation_message",
	{
		id,
		conversationId: text("conversation_id")
			.notNull()
			.references(() => conversationTable.id, { onDelete: "cascade" }),
		senderId: text("sender_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		body: text("body").notNull(),
		clientMessageId: text("client_message_id"),
		...timestamps,
	},
	(table) => [
		index("conversation_message_conversation_idx").on(table.conversationId, table.createdAt),
		uniqueIndex("conversation_message_client_id_idx").on(table.conversationId, table.senderId, table.clientMessageId),
	],
);

export const conversationUnreadTable = createTable(
	"conversation_unread",
	{
		id,
		conversationId: text("conversation_id")
			.notNull()
			.references(() => conversationTable.id, { onDelete: "cascade" }),
		userId: text("user_id").notNull().references(() => userTable.id, { onDelete: "cascade" }),
		unreadCount: integer("unread_count").notNull().default(0),
		lastReadAt: integer("last_read_at", { mode: "timestamp_ms" }),
		...timestamps,
	},
	(table) => [
		uniqueIndex("conversation_unread_identity_idx").on(table.conversationId, table.userId),
		index("conversation_unread_user_idx").on(table.userId),
	],
);

export type Connection = InferSelectModel<typeof connectionTable>;
export type Conversation = InferSelectModel<typeof conversationTable>;
export type ConversationMessage = InferSelectModel<typeof conversationMessageTable>;
export type ConversationUnread = InferSelectModel<typeof conversationUnreadTable>;

export const connectionRelations = relations(connectionTable, ({ one }) => ({
	userA: one(userTable, { fields: [connectionTable.userAId], references: [userTable.id], relationName: "connectionUserA" }),
	userB: one(userTable, { fields: [connectionTable.userBId], references: [userTable.id], relationName: "connectionUserB" }),
	conversation: one(conversationTable),
}));

export const conversationRelations = relations(conversationTable, ({ one, many }) => ({
	connection: one(connectionTable, { fields: [conversationTable.connectionId], references: [connectionTable.id] }),
	messages: many(conversationMessageTable),
	unread: many(conversationUnreadTable),
}));

export const conversationMessageRelations = relations(conversationMessageTable, ({ one }) => ({
	conversation: one(conversationTable, { fields: [conversationMessageTable.conversationId], references: [conversationTable.id] }),
	sender: one(userTable, { fields: [conversationMessageTable.senderId], references: [userTable.id] }),
}));

export const conversationUnreadRelations = relations(conversationUnreadTable, ({ one }) => ({
	conversation: one(conversationTable, { fields: [conversationUnreadTable.conversationId], references: [conversationTable.id] }),
	user: one(userTable, { fields: [conversationUnreadTable.userId], references: [userTable.id] }),
}));
