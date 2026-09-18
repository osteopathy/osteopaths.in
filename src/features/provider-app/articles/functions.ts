import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createArticle, deleteArticle, getArticle, listArticles, updateArticle } from "./server";
import { createArticleSchema, editArticleSchema } from "./form";
import { withServiceSlug } from "../with-service-slug";
import { z } from "zod";
const serviceSlugSchema = z.string().trim().min(1);
const articleIdSchema = z.object({ service: serviceSlugSchema, id: z.string().trim().min(1) });

export const listArticlesFn = createServerFn({ method: "GET" })
	.validator(z.object({ service: serviceSlugSchema }))
	.handler(async ({ data }) => listArticles(getRequest().headers, data.service));

export const getArticleFn = createServerFn({ method: "GET" }).validator(articleIdSchema).handler(async ({ data }) => getArticle(getRequest().headers, data.service, data.id));

export const createArticleFn = createServerFn({ method: "POST" }).validator(withServiceSlug(createArticleSchema)).handler(async ({ data }) => createArticle(getRequest().headers, data.service, data.data));

export const updateArticleFn = createServerFn({ method: "POST" }).validator(withServiceSlug(editArticleSchema)).handler(async ({ data }) => {
	const { id, ...input } = data.data;
	return updateArticle(getRequest().headers, data.service, id, input);
});

export const deleteArticleFn = createServerFn({ method: "POST" }).validator(articleIdSchema).handler(async ({ data }) => deleteArticle(getRequest().headers, data.service, data.id));
