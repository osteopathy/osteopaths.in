import { createFileRoute } from "@tanstack/react-router";
import { PublicArticleDetailPage } from "#/features/osteopathy/public-article-pages";
import { publicArticleByIdQueryOptions } from "#/features/osteopathy/public-articles";
import { publicProfileQueryOptions } from "#/features/osteopathy/directory.query-options";
import { OsteopathPublicProfilePage } from "#/features/osteopathy/public-profile-page";

export const Route = createFileRoute("/$articleId")({
	component: RootDynamicPage,
	loader: async ({ context, params }) => {
		const [profile, article] = await Promise.all([
			context.queryClient.ensureQueryData(publicProfileQueryOptions(params.articleId)),
			context.queryClient.ensureQueryData(publicArticleByIdQueryOptions(params.articleId)),
		]);
		return { profile, article };
	},
});

function RootDynamicPage() {
	const { articleId } = Route.useParams();
	const { profile, article } = Route.useLoaderData();
	if (article) return <PublicArticleDetailPage articleId={article.id} />;
	if (profile) return <OsteopathPublicProfilePage username={articleId} />;
	return <PublicArticleDetailPage articleId={articleId} />;
}
