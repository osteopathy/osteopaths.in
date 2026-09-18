import { createFileRoute } from "@tanstack/react-router";
import { ArticleDetailPage } from "#/features/provider-app/articles/detail-page";
import { articleQueryOptions, preloadProviderQuery } from "#/features/provider-app/query-options";

export const Route = createFileRoute("/$service/articles/$articleId")({
	component: ArticleDetailRoute,
	loader: ({ context, params }) => preloadProviderQuery(context.queryClient, articleQueryOptions(params.service, params.articleId)),
});

function ArticleDetailRoute() {
	const { articleId } = Route.useParams();
	return <ArticleDetailPage articleId={articleId} />;
}
