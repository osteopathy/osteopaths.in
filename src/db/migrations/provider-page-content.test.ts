import { createClient, type InStatement } from "@libsql/client";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("provider page content migration", () => {
	it("seeds About from the bio and the five editable FAQ snapshots", async () => {
		const client = createClient({ url: "file::memory:" });
		try {
			await client.execute(`
				CREATE TABLE service_provider (
					id text PRIMARY KEY NOT NULL,
					description text
				)
			`);
			await client.execute(`INSERT INTO service_provider VALUES ('provider-1', 'Existing bio')`);

			const source = await readFile(new URL("./0009_provider_page_content.sql", import.meta.url), "utf8");
			const statements = source
				.split(/--> statement-breakpoint/)
				.map((statement) => statement.trim())
				.filter(Boolean)
				.map((sql): InStatement => ({ sql, args: [] }));
			await client.batch(statements, "write");

			const result = await client.execute(`
				SELECT c.live_revision_id, r.about, r.approach, json_array_length(r.faqs) AS faq_count
				FROM service_provider_page_content c
				JOIN service_provider_page_content_revision r ON r.id = c.live_revision_id
			`);
			expect(result.rows).toEqual([{
				live_revision_id: "provider-1_page_content_revision_1",
				about: "Existing bio",
				approach: "",
				faq_count: 5,
			}]);
		} finally {
			await client.close();
		}
	});
});
