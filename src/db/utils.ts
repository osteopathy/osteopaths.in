import { generateRandomString, type RandomReader } from "@oslojs/crypto/random";
import { sql } from "drizzle-orm";
import { integer, sqliteTableCreator, text } from "drizzle-orm/sqlite-core";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const random: RandomReader = {
	read(bytes: Uint8Array): void {
		crypto.getRandomValues(bytes as Uint8Array<ArrayBuffer>);
	}
};

export const createTable = sqliteTableCreator((name) => name);

export const id = text("id")
	.primaryKey()
	.$defaultFn(() => generateRandomString(random, alphabet, 10));

export const timestamps = {
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.$onUpdate(() => /* @__PURE__ */ new Date())
		.notNull()
};
