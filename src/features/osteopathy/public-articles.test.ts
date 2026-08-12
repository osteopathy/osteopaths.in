import { describe, expect, it } from "vitest";

process.env.DATABASE_URL ??= "http://localhost";
process.env.DATABASE_AUTH_TOKEN ??= "test";

const { decodePublicArticleCursor, encodePublicArticleCursor } = await import("./public-articles.server");

describe("public article cursors", () => {
	it("round-trips an opaque URL-safe cursor", () => {
		const cursor = { publishedAt: 1_725_000_000_000, id: "ARTICLE_1" };
		const encoded = encodePublicArticleCursor(cursor);
		expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
		expect(decodePublicArticleCursor(encoded)).toEqual(cursor);
	});

	it("rejects malformed and wrong-shaped cursors", () => {
		expect(() => decodePublicArticleCursor("not a cursor")).toThrow("Invalid article cursor.");
		const wrongVersion = btoa(JSON.stringify({ v: 2, publishedAt: 1, id: "ARTICLE_1" }))
			.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
		expect(() => decodePublicArticleCursor(wrongVersion)).toThrow("Invalid article cursor.");
	});
});
