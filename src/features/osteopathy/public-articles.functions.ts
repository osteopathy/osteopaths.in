import { createServerFn } from "@tanstack/react-start";
import { getPublicArticleById, getPublicArticleBySlug, getPublicArticles } from "./public-articles.server";

const articleRouteData = (data: { username?: string; slug?: string }) => {
	const username = data?.username?.trim();
	if (!username) throw new Error("Username is required");
	return { username, slug: data?.slug?.trim() };
};

export const getPublicArticlesFn = createServerFn({ method: "GET" })
	.validator((data: { username: string; cursor?: string }) => ({
		username: articleRouteData(data).username,
		cursor: data?.cursor,
	}))
	.handler(({ data }) => getPublicArticles(data.username, { cursor: data.cursor }));

export const getPublicArticleBySlugFn = createServerFn({ method: "GET" })
	.validator(articleRouteData)
	.handler(({ data }) => getPublicArticleBySlug(data.username, data.slug ?? ""));

export const getPublicArticleByIdFn = createServerFn({ method: "GET" })
	.validator((data: { articleId?: string }) => {
		const articleId = data?.articleId?.trim();
		if (!articleId) throw new Error("Article ID is required");
		return { articleId };
	})
	.handler(({ data }) => getPublicArticleById(data.articleId));
