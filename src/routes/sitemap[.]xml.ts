import { createFileRoute } from "@tanstack/react-router";
import { getPublicOsteopathUsernames } from "#/features/osteopathy/directory.server";

const SITE_ORIGIN = "https://osteopaths.in";

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: async () => {
				const usernames = await getPublicOsteopathUsernames();
				const publicRoutes = [
					"",
					"/about",
					"/osteopathy/about",
				];
				const urls = [
					...publicRoutes.map((route) => `${SITE_ORIGIN}${route}`),
					...usernames.map((username) => `${SITE_ORIGIN}/${encodeURIComponent(username)}`),
				]
					.sort()
					.map((url) => `\t<url><loc>${escapeXml(url)}</loc></url>`)
					.join("\n");
				const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls ? `\n${urls}\n` : ""}</urlset>\n`;

				return new Response(body, {
					headers: {
						"Content-Type": "application/xml; charset=utf-8",
						"Cache-Control": "public, max-age=300, s-maxage=3600",
					},
				});
			},
		},
	},
});
