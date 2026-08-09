import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createArticle, deleteArticle, getArticle, listArticles, updateArticle } from "./server";
import { createArticleSchema, editArticleSchema } from "./form";
import { z } from "zod";
const articleIdSchema = z.object({ id: z.string().trim().min(1) });

export const listArticlesFn = createServerFn({ method: "GET" }).handler(async () => listArticles(getRequest().headers));

export const getArticleFn = createServerFn({ method: "GET" }).validator(articleIdSchema).handler(async ({ data }) => getArticle(getRequest().headers, data.id));

export const createArticleFn = createServerFn({ method: "POST" }).validator(createArticleSchema).handler(async ({ data }) => createArticle(getRequest().headers, data));

export const updateArticleFn = createServerFn({ method: "POST" }).validator(editArticleSchema).handler(async ({ data }) => {
	const { id, ...input } = data;
	return updateArticle(getRequest().headers, id, input);
});

export const deleteArticleFn = createServerFn({ method: "POST" }).validator(articleIdSchema).handler(async ({ data }) => deleteArticle(getRequest().headers, data.id));
