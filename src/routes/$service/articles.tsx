import { Outlet, createFileRoute } from "@tanstack/react-router";
import { PublicArticleListPage } from "#/features/osteopathy/public-article-pages";
import { publicArticlesQueryOptions } from "#/features/osteopathy/public-articles";
import { articleListSeo } from "#/features/osteopathy/public-article-seo";
import { articlesQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

/**
 * The one path that structurally collides between the provider-app tree and
 * the public username-profile tree: `/$service/articles` is both a
 * provider's own article-management screen and, when the segment names a
 * non-Service username, the public list of that provider's published
 * articles. Branch the same way the parent `/$service` route does.
 */
export const Route = createFileRoute("/$service/articles")({
	loader: async ({ context, params }) => {
		if (context.serviceSlugSet.has(params.service)) {
			await preloadProviderQuery(context.queryClient, articlesQueryOptions(params.service));
			return { kind: "service" as const };
		}
		const page = await context.queryClient.ensureQueryData(publicArticlesQueryOptions(params.service));
		return { kind: "username" as const, page };
	},
	head: ({ loaderData, params }) => {
		if (!loaderData || loaderData.kind === "service") return {};
		if (!loaderData.page) {
			return { meta: [{ name: "robots", content: "noindex,nofollow" }] };
		}
		const seo = articleListSeo(loaderData.page, params.service);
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
	component: ArticlesRoute,
});

function ArticlesRoute() {
	const data = Route.useLoaderData();
	const { service } = Route.useParams();
	if (data?.kind === "username") {
		return <PublicArticleListPage username={service} />;
	}
	return <Outlet />;
}
