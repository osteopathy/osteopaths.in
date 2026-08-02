import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createArticle, deleteArticle, listArticles, updateArticle } from "./server";

export const listArticlesFn = createServerFn({ method: "GET" }).handler(async () => listArticles(getRequest().headers));

export const createArticleFn = createServerFn({ method: "POST" }).handler(async ({ data }) => {
	if (!data) throw new Error("Article data is required.");
	return createArticle(getRequest().headers, data);
});

export const updateArticleFn = createServerFn({ method: "POST" }).handler(async ({ data }) => {
	if (!data?.id) throw new Error("Article id is required.");
	return updateArticle(getRequest().headers, data.id, data);
});

export const deleteArticleFn = createServerFn({ method: "POST" }).handler(async ({ data }) => {
	if (!data?.id) throw new Error("Article id is required.");
	return deleteArticle(getRequest().headers, data.id);
});
