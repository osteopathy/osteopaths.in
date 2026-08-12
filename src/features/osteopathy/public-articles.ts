import { queryOptions } from "@tanstack/react-query";
import { getPublicArticleByIdFn, getPublicArticleBySlugFn, getPublicArticlesFn } from "./public-articles.functions";

export type PublicArticleContributor = {
	id: string;
	username: string;
	displayName: string;
	profilePhotoUrl: string | null;
	role: string;
};

export type PublicArticleProvider = Omit<PublicArticleContributor, "role">;

export type PublicArticleSummary = {
	id: string;
	slug: string;
	title: string;
	excerpt: string;
	coverImage: string | null;
	coverImageAlt: string | null;
	publishedAt: Date | null;
	readingTimeMinutes: number | null;
	primaryProvider?: PublicArticleProvider;
};

export type PublicArticle = PublicArticleSummary & {
	content: string;
	contentType: "markdown" | "html" | "json";
	provider: {
		username: string;
		displayName: string;
		profilePhotoUrl: string | null;
	};
	primaryProvider: PublicArticleProvider;
	contributors: PublicArticleContributor[];
	related: PublicArticleSummary[];
};

export type PublicArticlePage = {
	provider: PublicArticleProvider;
	articles: PublicArticleSummary[];
	nextCursor: string | null;
};

export const publicArticlesQueryKey = (username: string, cursor?: string) =>
	["osteopaths", "articles", username, cursor ?? null] as const;
export const publicArticleQueryKey = (username: string, slug: string) =>
	["osteopaths", "article", username, slug] as const;

export function publicArticlesQueryOptions(username: string, cursor?: string) {
	return queryOptions<PublicArticlePage | null>({
		queryKey: publicArticlesQueryKey(username, cursor),
		queryFn: () => getPublicArticlesFn({ data: { username, cursor } }),
		retry: false,
		staleTime: 60_000,
	});
}

export const publicProviderArticlesQueryOptions = publicArticlesQueryOptions;

export function publicArticleQueryOptions(username: string, slug: string) {
	return queryOptions<PublicArticle | null>({
		queryKey: publicArticleQueryKey(username, slug),
		queryFn: () => getPublicArticleBySlugFn({ data: { username, slug } }),
		retry: false,
		staleTime: 60_000,
	});
}

export function publicArticleByIdQueryOptions(articleId: string) {
	return queryOptions<PublicArticle | null>({
		queryKey: ["osteopaths", "article", articleId] as const,
		queryFn: () => getPublicArticleByIdFn({ data: { articleId } }),
		retry: false,
		staleTime: 60_000,
	});
}
