import { createTable, timestamps } from "../../utils"
import { index, integer, text } from "drizzle-orm/sqlite-core";

export const verificationTable = createTable(
	"user_verification",
	{
		id: text("id").primaryKey(),
		identifier: text("identifier").notNull(),
		value: text("value").notNull(),
		expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
		...timestamps
	},
	(table) => [index("verification_identifier_idx").on(table.identifier)],
);
