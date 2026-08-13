import type { PublicArticle, PublicArticlePage } from "./public-articles";

export const SITE_ORIGIN = "https://osteopaths.in";

function truncate(value: string, maxLength: number) {
	return value.length > maxLength ? `${value.slice(0, maxLength - 1).trimEnd()}…` : value;
}

export function articleListSeo(page: PublicArticlePage, username: string) {
	const providerName = page.provider.displayName;
	const title = `${providerName}'s Articles | osteopaths.in`;
	const description = truncate(
		`Read the latest osteopathy articles and practice notes from ${providerName}.`,
		160,
	);
	const canonicalUrl = `${SITE_ORIGIN}/${encodeURIComponent(username)}/articles`;
	const articles = page.articles;

	return {
		title,
		description,
		canonicalUrl,
		robots: articles.length ? "index,follow" : "noindex,follow",
		ogImage: `${SITE_ORIGIN}/api/og/${encodeURIComponent(username)}`,
		jsonLd: articles.length
			? JSON.stringify({
					"@context": "https://schema.org",
					"@type": "CollectionPage",
					name: title,
					description,
					url: canonicalUrl,
					mainEntity: {
						"@type": "ItemList",
						itemListElement: articles.map((article, index) => ({
							"@type": "ListItem",
							position: index + 1,
							url: `${SITE_ORIGIN}/articles/${encodeURIComponent(article.id)}`,
							name: article.title,
						})),
					},
				}).replace(/</g, "\\u003c")
			: null,
	};
}

export function articleDetailSeo(article: PublicArticle) {
	const title = `${article.title} | ${article.primaryProvider.displayName} | osteopaths.in`;
	const description = truncate(article.excerpt, 160);
	const canonicalUrl = `${SITE_ORIGIN}/articles/${encodeURIComponent(article.id)}`;
	const image = article.coverImage || `${SITE_ORIGIN}/api/og/${encodeURIComponent(article.primaryProvider.username)}`;

	return {
		title,
		description,
		canonicalUrl,
		robots: "index,follow",
		image,
		jsonLd: JSON.stringify({
			"@context": "https://schema.org",
			"@type": "Article",
			headline: article.title,
			description,
			url: canonicalUrl,
			image: article.coverImage ? [article.coverImage] : undefined,
			datePublished: article.publishedAt?.toISOString(),
			author: [
				article.primaryProvider,
				...article.contributors,
			].map((author) => ({
				"@type": "Person",
				name: author.displayName,
				url: `${SITE_ORIGIN}/${encodeURIComponent(author.username)}`,
			})),
			publisher: {
				"@type": "Organization",
				name: "osteopaths.in",
				url: SITE_ORIGIN,
			},
		}).replace(/</g, "\\u003c"),
	};
}
