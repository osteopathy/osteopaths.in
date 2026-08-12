import { createFileRoute } from "@tanstack/react-router";
import { PublicArticleListPage } from "#/features/osteopathy/public-article-pages";
import { publicArticlesQueryOptions } from "#/features/osteopathy/public-articles";
import { articleListSeo } from "#/features/osteopathy/public-article-seo";

export const Route = createFileRoute("/$username/articles/")({
	component: PublicArticleListPage,
	loader: ({ context, params }) => context.queryClient.ensureQueryData(publicArticlesQueryOptions(params.username)),
	head: ({ loaderData, params }) => {
		if (!loaderData) {
			return {
				meta: [{ name: "robots", content: "noindex,nofollow" }],
			};
		}
		const seo = articleListSeo(loaderData, params.username);
		return {
			meta: [
				{ title: seo.title },
				{ name: "description", content: seo.description },
				{ name: "robots", content: seo.robots },
				{ property: "og:title", content: seo.title },
				{ property: "og:description", content: seo.description },
				{ property: "og:url", content: seo.canonicalUrl },
				{ property: "og:type", content: "website" },
				{ property: "og:site_name", content: "osteopaths.in" },
				{ property: "og:image", content: seo.ogImage },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:title", content: seo.title },
				{ name: "twitter:description", content: seo.description },
				{ name: "twitter:image", content: seo.ogImage },
			],
			links: [{ rel: "canonical", href: seo.canonicalUrl }],
			scripts: seo.jsonLd ? [{ type: "application/ld+json", children: seo.jsonLd }] : [],
		};
	},
});
