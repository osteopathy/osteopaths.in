import { and, asc, eq } from "drizzle-orm";
import { requireOsteopathyProvider } from "../provider-access.server";
import { db } from "#/db";
import { articleProviderTable, articleTable } from "#/db/schema";

export type ArticleInput = {
	title: string;
	excerpt: string;
	content: string;
	coverImage?: string;
	status?: "draft" | "published" | "archived";
	contentType?: "markdown" | "html" | "json";
};

export type ArticleRecord = {
	id: string;
	slug: string;
	title: string;
	excerpt: string;
	content: string;
	contentType: "markdown" | "html" | "json";
	coverImage: string | null;
	status: "draft" | "published" | "archived";
	publishedAt: Date | null;
};

function slugify(value: string) {
	return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "article";
}

function normalizeArticleInput(input: ArticleInput) {
	const title = input.title?.trim();
	const excerpt = input.excerpt?.trim();
	const content = input.content?.trim();
	if (!title) throw new Error("Article title is required.");
	if (!excerpt) throw new Error("Article excerpt is required.");
	if (!content) throw new Error("Article content is required.");
	return {
		title,
		excerpt,
		content,
		contentType: input.contentType ?? "markdown",
		coverImage: input.coverImage?.trim() || null,
		status: input.status ?? "draft",
	};
}

async function getOwnedArticle(providerId: string, id: string) {
	const [owned] = await db
		.select({ id: articleTable.id })
		.from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.where(and(eq(articleTable.id, id), eq(articleProviderTable.providerId, providerId)));
	if (!owned) throw new Error("Article not found.");
	return owned;
}

function selectArticle() {
	return {
		id: articleTable.id,
		slug: articleTable.slug,
		title: articleTable.title,
		excerpt: articleTable.excerpt,
		content: articleTable.content,
		contentType: articleTable.contentType,
		coverImage: articleTable.coverImage,
		status: articleTable.status,
		publishedAt: articleTable.publishedAt,
	};
}

export async function listArticles(headers: Headers, serviceSlug: string): Promise<ArticleRecord[]> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	return db.select(selectArticle())
		.from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.where(eq(articleProviderTable.providerId, providerId))
		.orderBy(asc(articleTable.createdAt));
}

export async function getArticle(headers: Headers, serviceSlug: string, id: string): Promise<ArticleRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getOwnedArticle(providerId, id);
	const [article] = await db
		.select(selectArticle())
		.from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.where(and(eq(articleTable.id, id), eq(articleProviderTable.providerId, providerId)));
	if (!article) throw new Error("Article not found.");
	return article;
}

export async function createArticle(headers: Headers, serviceSlug: string, input: ArticleInput): Promise<ArticleRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalized = normalizeArticleInput(input);
	return db.transaction(async (tx) => {
		const [created] = await tx.insert(articleTable).values({
			...normalized,
			slug: `${slugify(normalized.title)}-${Date.now()}`,
			publishedAt: normalized.status === "published" ? new Date() : null,
		}).returning(selectArticle());
		if (!created) throw new Error("Unable to create article.");
		await tx.insert(articleProviderTable).values({ articleId: created.id, providerId, isPrimary: true, role: "Author" });
		return created;
	});
}

export async function updateArticle(headers: Headers, serviceSlug: string, id: string, input: ArticleInput): Promise<ArticleRecord> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getOwnedArticle(providerId, id);
	const normalized = normalizeArticleInput(input);
	const [updated] = await db.update(articleTable).set({
		...normalized,
		publishedAt: normalized.status === "published" ? new Date() : null,
	}).where(eq(articleTable.id, id)).returning(selectArticle());
	if (!updated) throw new Error("Article not found.");
	return updated;
}

export async function deleteArticle(headers: Headers, serviceSlug: string, id: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await getOwnedArticle(providerId, id);
	await db.delete(articleTable).where(eq(articleTable.id, id));
}
