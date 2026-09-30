import { createFileRoute } from "@tanstack/react-router";
import { getPublicOsteopathUsernames } from "#/features/osteopathy/directory.server";
import { getPublicArticleSitemapEntries } from "#/features/osteopathy/public-articles.server";

const SITE_ORIGIN = "https://wellbeing.qo1.workers.dev";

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
				const [usernames, articles] = await Promise.all([
					// No slug: every publicly-visible provider across every
					// active/retired Service, not just osteopathy.
					getPublicOsteopathUsernames(),
					getPublicArticleSitemapEntries(),
				]);
				const articleProviders = new Set(articles.map((article) => article.username));
				const publicRoutes = [
					"",
					"/brand",
					"/osteopathy/about",
					"/terms-and-conditions",
					"/privacy-policy",
				];
				const urls = [
					...publicRoutes.map((route) => `${SITE_ORIGIN}${route}`),
					...usernames.map((username) => `${SITE_ORIGIN}/${encodeURIComponent(username)}`),
					...Array.from(articleProviders).map((username) =>
						`${SITE_ORIGIN}/${encodeURIComponent(username)}/articles`),
					...articles.map((article) => `${SITE_ORIGIN}/articles/${encodeURIComponent(article.id)}`),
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
