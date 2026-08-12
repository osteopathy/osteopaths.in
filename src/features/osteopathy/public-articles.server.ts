import { and, desc, eq, isNotNull, lte, lt, ne, or } from "drizzle-orm";
import { db } from "#/db";
import { articleProviderTable, articleTable, serviceProviderTable, serviceTable } from "#/db/schema";
import type { PublicArticle, PublicArticleProvider, PublicArticleSummary, PublicArticlePage } from "./public-articles";

export const PUBLIC_ARTICLE_PAGE_SIZE = 20;
export const PUBLIC_RELATED_ARTICLE_LIMIT = 3;
const serviceSlug = "osteopathy";

const summary = {
	id: articleTable.id,
	slug: articleTable.slug,
	title: articleTable.title,
	excerpt: articleTable.excerpt,
	coverImage: articleTable.coverImage,
	coverImageAlt: articleTable.coverImageAlt,
	publishedAt: articleTable.publishedAt,
	readingTimeMinutes: articleTable.readingTimeMinutes,
};

const providerColumns = {
	id: serviceProviderTable.id,
	username: serviceProviderTable.username,
	displayName: serviceProviderTable.placeName,
	profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
};

function publicProviderWhere() {
	return [
		eq(serviceProviderTable.status, "active" as const),
		eq(serviceProviderTable.visibilityType, "public" as const),
		eq(serviceTable.slug, serviceSlug),
	];
}

function provider(value: { id: string; username: string; displayName: string | null; profilePhotoUrl: string | null }): PublicArticleProvider {
	return { ...value, displayName: value.displayName || value.username };
}

type ArticleCursor = { publishedAt: number; id: string };

export function encodePublicArticleCursor(cursor: ArticleCursor) {
	if (!Number.isInteger(cursor.publishedAt) || !cursor.id.trim()) throw new Error("Invalid article cursor.");
	return btoa(JSON.stringify({ v: 1, ...cursor })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodePublicArticleCursor(value?: string): ArticleCursor | null {
	if (!value) return null;
	try {
		if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error();
		const decoded = JSON.parse(atob(value.replace(/-/g, "+").replace(/_/g, "/"))) as {
			v?: number; publishedAt?: number; id?: string;
		};
		if (decoded.v !== 1 || !Number.isInteger(decoded.publishedAt) || !Number.isFinite(decoded.publishedAt) ||
			!decoded.id || !/^[A-Za-z0-9_-]+$/.test(decoded.id)) throw new Error();
		const publishedAt = decoded.publishedAt as number;
		const id = decoded.id as string;
		if (!Number.isFinite(new Date(publishedAt).getTime())) throw new Error();
		return { publishedAt, id };
	} catch {
		throw new Error("Invalid article cursor.");
	}
}

async function providerForUsername(username: string) {
	const [row] = await db.select(providerColumns).from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(eq(serviceProviderTable.username, username), ...publicProviderWhere())).limit(1);
	return row ? provider(row) : null;
}

async function publicProvidersForArticle(articleId: string) {
	const rows = await db.select({
		...providerColumns,
		isPrimary: articleProviderTable.isPrimary,
		displayOrder: articleProviderTable.displayOrder,
		role: articleProviderTable.role,
	}).from(articleProviderTable)
		.innerJoin(serviceProviderTable, eq(articleProviderTable.providerId, serviceProviderTable.id))
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(eq(articleProviderTable.articleId, articleId), ...publicProviderWhere()));
	const sorted = rows.sort((a, b) =>
		Number(b.isPrimary) - Number(a.isPrimary) ||
		a.displayOrder - b.displayOrder ||
		a.username.localeCompare(b.username) ||
		a.id.localeCompare(b.id),
	);
	const seen = new Set<string>();
	return sorted.filter((row) => {
		if (seen.has(row.id)) return false;
		seen.add(row.id);
		return true;
	});
}

function toSummary(row: typeof summary extends never ? never : PublicArticleSummary, primaryProvider?: PublicArticleProvider) {
	return primaryProvider ? { ...row, primaryProvider } : row;
}

export async function getPublicArticles(username: string, options: { cursor?: string } = {}): Promise<PublicArticlePage | null> {
	const publicProvider = await providerForUsername(username.trim());
	if (!publicProvider) return null;
	const cursor = decodePublicArticleCursor(options.cursor);
	const where = [
		eq(articleProviderTable.providerId, publicProvider.id),
		eq(articleTable.status, "published" as const),
		isNotNull(articleTable.publishedAt),
		lte(articleTable.publishedAt, new Date()),
	];
	if (cursor) {
		const date = new Date(cursor.publishedAt);
		where.push(or(lt(articleTable.publishedAt, date), and(eq(articleTable.publishedAt, date), lt(articleTable.id, cursor.id)))!);
	}
	const rows = await db.select(summary).from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.where(and(...where))
		.orderBy(desc(articleTable.publishedAt), desc(articleTable.id))
		.limit(PUBLIC_ARTICLE_PAGE_SIZE + 1);
	const page = rows.slice(0, PUBLIC_ARTICLE_PAGE_SIZE);
	const last = page.at(-1);
	return {
		provider: publicProvider,
		articles: page.map((row) => toSummary(row, publicProvider)),
		nextCursor: rows.length > PUBLIC_ARTICLE_PAGE_SIZE && last?.publishedAt
			? encodePublicArticleCursor({ publishedAt: last.publishedAt.getTime(), id: last.id })
			: null,
	};
}

export async function getPublicArticleById(articleId: string): Promise<PublicArticle | null> {
	const [article] = await db.select({
		...summary,
		content: articleTable.content,
		contentType: articleTable.contentType,
	}).from(articleTable).where(and(
		eq(articleTable.id, articleId),
		eq(articleTable.status, "published" as const),
		isNotNull(articleTable.publishedAt),
		lte(articleTable.publishedAt, new Date()),
	)).limit(1);
	if (!article?.publishedAt) return null;
	const associations = await publicProvidersForArticle(articleId);
	if (!associations.length) return null;
	const primary = provider(associations[0]);
	const contributors = associations.slice(1).map((row) => ({ ...provider(row), role: row.role }));
	return {
		...article,
		provider: primary,
		primaryProvider: primary,
		contributors,
		related: await getPublicRelatedArticles(articleId, primary.id),
	};
}

export async function getPublicArticleBySlug(username: string, slug: string) {
	const publicProvider = await providerForUsername(username.trim());
	if (!publicProvider) return null;
	const [article] = await db.select({ id: articleTable.id }).from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.where(and(eq(articleProviderTable.providerId, publicProvider.id), eq(articleTable.slug, slug),
			eq(articleTable.status, "published" as const), isNotNull(articleTable.publishedAt),
			lte(articleTable.publishedAt, new Date()))).limit(1);
	return article ? getPublicArticleById(article.id) : null;
}

export async function getPublicRelatedArticles(articleId: string, providerId: string, limit = PUBLIC_RELATED_ARTICLE_LIMIT): Promise<PublicArticleSummary[]> {
	const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 20);
	const rows = await db.select({ ...summary, provider: providerColumns }).from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.innerJoin(serviceProviderTable, eq(articleProviderTable.providerId, serviceProviderTable.id))
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(eq(articleProviderTable.providerId, providerId), ne(articleTable.id, articleId),
			...publicProviderWhere(), eq(articleTable.status, "published" as const),
			isNotNull(articleTable.publishedAt), lte(articleTable.publishedAt, new Date())))
		.orderBy(desc(articleTable.publishedAt), desc(articleTable.id)).limit(safeLimit);
	return rows.filter((row) => row.publishedAt !== null).map(({ provider: rowProvider, ...row }) => ({
		...row,
		primaryProvider: provider(rowProvider),
	}));
}

export async function getPublicArticleSitemapEntries() {
	const rows = await db.select({
		id: articleTable.id,
		username: serviceProviderTable.username,
	}).from(articleTable)
		.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
		.innerJoin(serviceProviderTable, eq(articleProviderTable.providerId, serviceProviderTable.id))
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(
			...publicProviderWhere(),
			eq(articleTable.status, "published" as const),
			isNotNull(articleTable.publishedAt),
			lte(articleTable.publishedAt, new Date()),
		));

	const seen = new Set<string>();
	return rows.filter((row) => {
		if (seen.has(row.id)) return false;
		seen.add(row.id);
		return true;
	});
}

export const listPublicProviderArticles = getPublicArticles;
export const getPublicArticle = getPublicArticleById;
export const listRelatedPublicArticles = getPublicRelatedArticles;
