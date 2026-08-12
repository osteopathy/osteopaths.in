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

async function tableSql(tableName: string) {
	const result = await client.execute({
		sql: `SELECT "sql" FROM "sqlite_master" WHERE "type" = 'table' AND "name" = ? LIMIT 1`,
		args: [tableName],
	});
	return String(result.rows[0]?.sql ?? "");
}

async function hasColumn(tableName: string, columnName: string) {
	const result = await client.execute(`PRAGMA table_info("${tableName}")`);
	return result.rows.some((row) => row.name === columnName);
}

async function migrationAlreadyReflected(migrationId: string) {
	if (migrationId === "0000_multi_location_appointment_offerings") {
		return (
			await hasColumn("service_provider", "appointment_location_mode")
			&& Boolean(await tableSql("service_provider_practice_location"))
			&& Boolean(await tableSql("service_provider_location_offering"))
			&& await hasColumn("service_provider_weekly_hours", "location_id")
			&& await hasColumn("service_provider_date_wise_schedule", "location_id")
			&& await hasColumn("service_provider_appointment", "location_id")
			&& await hasColumn("service_provider_appointment", "location_snapshot")
			&& await hasColumn("service_provider_appointment", "offering_snapshot")
		);
	}
	if (migrationId === "0001_provider_appointment_impact_alerts") {
		return Boolean(await tableSql("service_provider_appointment_impact_alert"));
	}
	if (migrationId === "0002_canonical_location_schedules") {
		const [weeklySql, dateSql] = await Promise.all([
			tableSql("service_provider_weekly_hours"),
			tableSql("service_provider_date_wise_schedule"),
		]);
		const weeklyInfo = await client.execute(`PRAGMA table_info("service_provider_weekly_hours")`);
		const location = weeklyInfo.rows.find((row) => row.name === "location_id");
		return (
			Number(location?.notnull) === 1
			&& weeklySql.includes("service_provider_weekly_hours_valid_interval")
			&& dateSql.includes("service_provider_date_schedule_valid_window")
		);
	}
	if (migrationId === "0003_normalize_schedule_time_constraints") {
		const [weeklySql, dateSql, nonCanonical] = await Promise.all([
			tableSql("service_provider_weekly_hours"),
			tableSql("service_provider_date_wise_schedule"),
			client.execute(`
				SELECT
					(SELECT COUNT(*) FROM "service_provider_weekly_hours"
						WHERE length("start_time") != 5 OR length("end_time") != 5)
					+
					(SELECT COUNT(*) FROM "service_provider_date_wise_schedule"
						WHERE "disabled" = false
							AND (length("start_time") != 5 OR length("end_time") != 5))
					AS "count"
			`),
		]);
		return (
			weeklySql.includes("CAST(substr")
			&& dateSql.includes("CAST(substr")
			&& Number(nonCanonical.rows[0]?.count ?? 0) === 0
		);
	}
	if (migrationId === "0004_provider_profile_visibility") {
		return await hasColumn("service_provider", "visibility_type");
	}
	if (migrationId === "0006_fix_provider_visibility_column") {
		return await hasColumn("service_provider", "visibility_type");
	}
	return false;
}

for (const file of migrationFiles) {
	const migrationId = basename(file, ".sql");
	const existing = await client.execute({
		sql: 'SELECT "id" FROM "__app_migrations" WHERE "id" = ? LIMIT 1',
		args: [migrationId]
	});

	if (existing.rows.length > 0) continue;
	if (await migrationAlreadyReflected(migrationId)) {
		await client.execute({
			sql: 'INSERT INTO "__app_migrations" ("id", "applied_at") VALUES (?, ?)',
			args: [migrationId, Date.now()],
		});
		console.log(`Recorded existing ${migrationId}`);
		continue;
	}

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
