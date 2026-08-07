import "dotenv/config";
import { createClient, type InStatement } from "@libsql/client";
import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const databaseUrl = process.env.DATABASE_URL;
const authToken = process.env.DATABASE_AUTH_TOKEN;

if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const client = createClient({ url: databaseUrl, authToken });
const migrationDirectory = join(dirname(fileURLToPath(import.meta.url)), "../src/db/migrations");

const migrationFiles = (await readdir(migrationDirectory))
	.filter((file) => /^\d+_.+\.sql$/.test(file))
	.sort();

await client.execute(`
	CREATE TABLE IF NOT EXISTS "__app_migrations" (
		"id" text PRIMARY KEY NOT NULL,
		"applied_at" integer NOT NULL
	)
`);

for (const file of migrationFiles) {
	const migrationId = basename(file, ".sql");
	const existing = await client.execute({
		sql: 'SELECT "id" FROM "__app_migrations" WHERE "id" = ? LIMIT 1',
		args: [migrationId]
	});

	if (existing.rows.length > 0) continue;

	const source = await readFile(join(migrationDirectory, file), "utf8");
	const statements = source
		.split(/--> statement-breakpoint/)
		.map((statement) => statement.trim())
		.filter(Boolean)
		.map((sql): InStatement => ({ sql, args: [] }));

	await client.batch(
		[
			...statements,
			{
				sql: 'INSERT INTO "__app_migrations" ("id", "applied_at") VALUES (?, ?)',
				args: [migrationId, Date.now()]
			}
		],
		"write"
	);

	console.log(`Applied ${migrationId}`);
}

await client.close();
