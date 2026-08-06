import { createFileRoute } from "@tanstack/react-router";
import { getPublicOsteopathUsernames } from "#/features/osteopathy/directory.server";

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
			GET: async ({ request }) => {
				const origin = new URL(request.url).origin;
				const usernames = await getPublicOsteopathUsernames();
				const urls = usernames
					.map((username) => `\t<url><loc>${escapeXml(`${origin}/${encodeURIComponent(username)}`)}</loc></url>`)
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
