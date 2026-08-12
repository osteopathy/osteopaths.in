import { createFileRoute } from "@tanstack/react-router";
import { PublicArticleDetailPage } from "#/features/osteopathy/public-article-pages";
import { publicArticleByIdQueryOptions } from "#/features/osteopathy/public-articles";

export const Route = createFileRoute("/$articleId")({
	component: () => <PublicArticleDetailPage articleId={Route.useParams().articleId} />,
	loader: ({ context, params }) => context.queryClient.ensureQueryData(publicArticleByIdQueryOptions(params.articleId)),
});
