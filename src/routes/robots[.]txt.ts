import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/robots.txt")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				const sitemapUrl = new URL("/sitemap.xml", request.url).toString();
				const body = [
					"User-agent: *",
					"Allow: /",
					"Disallow: /osteopathy/",
					"Allow: /osteopathy/about",
					"Disallow: /api/",
					"Disallow: /sign-in",
					`Sitemap: ${sitemapUrl}`,
					"",
				].join("\n");

				return new Response(body, {
					headers: {
						"Content-Type": "text/plain; charset=utf-8",
						"Cache-Control": "public, max-age=3600",
					},
				});
			},
		},
	},
});
