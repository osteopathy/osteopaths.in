import { createClient, type InStatement } from "@libsql/client";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("canonical location schedule migration", () => {
	it("accepts chronologically valid legacy times without a leading zero", async () => {
		const client = createClient({ url: "file::memory:" });
		try {
			for (const sql of [
				`CREATE TABLE service_provider (id text PRIMARY KEY NOT NULL)`,
				`CREATE TABLE service_provider_practice_location (
					id text PRIMARY KEY NOT NULL,
					service_provider_id text NOT NULL,
					is_primary integer DEFAULT false NOT NULL
				)`,
				`CREATE TABLE service_provider_weekly_hours (
					id text PRIMARY KEY NOT NULL,
					service_provider_id text NOT NULL,
					location_id text,
					weekday text NOT NULL,
					start_time text NOT NULL,
					end_time text NOT NULL,
					created_at integer NOT NULL,
					updated_at integer NOT NULL
				)`,
				`CREATE TABLE service_provider_date_wise_schedule (
					id text PRIMARY KEY NOT NULL,
					service_provider_id text NOT NULL,
					location_id text,
					date text NOT NULL,
					start_time text,
					end_time text,
					disabled integer DEFAULT false NOT NULL,
					created_at integer NOT NULL,
					updated_at integer NOT NULL
				)`,
			]) {
				await client.execute(sql);
			}
			await client.execute(`INSERT INTO service_provider VALUES ('provider')`);
			await client.execute(`INSERT INTO service_provider_practice_location VALUES ('clinic', 'provider', true)`);
			await client.execute(`INSERT INTO service_provider_weekly_hours VALUES ('weekly', 'provider', 'clinic', 'Mon', '9:00', '18:00', 1, 1)`);

			const source = await readFile(new URL("./0002_canonical_location_schedules.sql", import.meta.url), "utf8");
			const statements = source
				.split(/--> statement-breakpoint/)
				.map((statement) => statement.trim())
				.filter(Boolean)
				.map((sql): InStatement => ({ sql, args: [] }));

			await client.batch(statements, "write");

			const result = await client.execute(`SELECT start_time, end_time FROM service_provider_weekly_hours`);
			expect(result.rows).toEqual([{ start_time: "09:00", end_time: "18:00" }]);
		} finally {
			await client.close();
		}
	});

	it("adds the offering price visibility column", async () => {
		const client = createClient({ url: "file::memory:" });
		try {
			await client.execute(`
				CREATE TABLE service_provider_offering (
					id text PRIMARY KEY NOT NULL,
					service_provider_id text NOT NULL,
					name text NOT NULL,
					description text,
					duration_minutes integer NOT NULL,
					price real NOT NULL,
					currency text NOT NULL,
					sort_order integer DEFAULT 0 NOT NULL
				)
			`);

			const source = await readFile(new URL("./0007_offering_price_visibility.sql", import.meta.url), "utf8");
			await client.execute(source);

			const columns = await client.execute(`PRAGMA table_info("service_provider_offering")`);
			expect(columns.rows.some((row) => row.name === "is_price_shared_by_provider")).toBe(true);
		} finally {
			await client.close();
		}
	});
});
