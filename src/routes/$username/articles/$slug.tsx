import { createFileRoute } from "@tanstack/react-router";
import { PublicArticleDetailPage } from "#/features/osteopathy/public-article-pages";
import { publicArticleQueryOptions } from "#/features/osteopathy/public-articles";
import { articleDetailSeo } from "#/features/osteopathy/public-article-seo";

export const Route = createFileRoute("/$username/articles/$slug")({
	component: PublicArticleDetailPage,
	loader: ({ context, params }) => context.queryClient.ensureQueryData(publicArticleQueryOptions(params.username, params.slug)),
	head: ({ loaderData }) => {
		if (!loaderData) {
			return { meta: [{ name: "robots", content: "noindex,nofollow" }] };
		}
		const seo = articleDetailSeo(loaderData);
		return {
			meta: [
				{ title: seo.title },
				{ name: "description", content: seo.description },
				{ name: "robots", content: seo.robots },
				{ property: "og:title", content: seo.title },
				{ property: "og:description", content: seo.description },
				{ property: "og:url", content: seo.canonicalUrl },
				{ property: "og:type", content: "article" },
				{ property: "og:site_name", content: "osteopaths.in" },
				{ property: "og:image", content: seo.image },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:title", content: seo.title },
				{ name: "twitter:description", content: seo.description },
				{ name: "twitter:image", content: seo.image },
			],
			links: [{ rel: "canonical", href: seo.canonicalUrl }],
			scripts: [{ type: "application/ld+json", children: seo.jsonLd }],
		};
	},
});
