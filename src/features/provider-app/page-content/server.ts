import { and, asc, desc, eq, max } from "drizzle-orm";
import { db } from "#/db";
import {
	providerPageContentRevisionTable,
	providerPageContentTable,
	serviceProviderTable,
	serviceProviderStatTable,
	serviceStatDefinitionTable,
	type ProviderPageFaq,
	type ProviderPageContentRevision,
} from "#/db/schema";
import { requireOsteopathyProvider } from "../provider-access.server";
import { PAGE_CONTENT_LIMITS } from "./constants";

export { PAGE_CONTENT_LIMITS } from "./constants";

export const DEFAULT_PROVIDER_FAQS: ProviderPageFaq[] = [
	{
		question: "What should I expect at my first appointment?",
		answer:
			"Your osteopath will begin with a conversation about your health history, followed by a hands-on assessment. Treatment often begins the same day.",
	},
	{
		question: "Do I need a referral to book?",
		answer: "No referral is required. Contact the practice directly to arrange your appointment.",
	},
	{
		question: "What should I wear?",
		answer: "Loose, comfortable clothing that lets you move freely is best.",
	},
	{
		question: "What are your hours?",
		answer: "Contact the practice for current opening hours.",
	},
	{
		question: "What if I need to reschedule?",
		answer: "Get in touch as early as you can using the contact details above.",
	},
];

export type ProviderPageContentInput = {
	about: string;
	approach: string;
	faqs: ProviderPageFaq[];
};

export type ProviderPageContentEditorData = {
	live: ProviderPageContentRevision;
	revisions: ProviderPageContentRevision[];
	stats: Array<{
		id: string;
		key: string;
		label: string;
		description: string | null;
		value: string | null;
	}>;
};

function trimmed(value: string): string {
	return value.trim();
}

export function normalizeProviderPageContent(input: ProviderPageContentInput): ProviderPageContentInput {
	const about = trimmed(input.about);
	const approach = trimmed(input.approach);
	const faqs = input.faqs.map((faq) => ({
		question: trimmed(faq.question),
		answer: trimmed(faq.answer),
	}));

	if (about.length > PAGE_CONTENT_LIMITS.about) throw new Error("About must be 2,000 characters or fewer.");
	if (approach.length > PAGE_CONTENT_LIMITS.approach) throw new Error("Approach must be 2,000 characters or fewer.");
	if (faqs.length > PAGE_CONTENT_LIMITS.faqs) throw new Error("You can add at most 10 FAQs.");
	if (faqs.some((faq) => !faq.question || !faq.answer)) throw new Error("FAQs must have both a question and an answer.");
	if (faqs.some((faq) => faq.question.length > PAGE_CONTENT_LIMITS.question)) {
		throw new Error("FAQ questions must be 200 characters or fewer.");
	}
	if (faqs.some((faq) => faq.answer.length > PAGE_CONTENT_LIMITS.answer)) {
		throw new Error("FAQ answers must be 1,000 characters or fewer.");
	}

	return { about, approach, faqs };
}

async function ensurePageContent(providerId: string) {
	const existing = await db.query.providerPageContentTable.findFirst({
		where: eq(providerPageContentTable.serviceProviderId, providerId),
	});
	if (existing) return existing;

	const provider = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.id, providerId),
	});
	if (!provider) throw new Error("Provider not found.");

	return db.transaction(async (tx) => {
		const [document] = await tx
			.insert(providerPageContentTable)
			.values({ serviceProviderId: providerId })
			.onConflictDoNothing()
			.returning();
		const current = document ?? (await tx.query.providerPageContentTable.findFirst({
			where: eq(providerPageContentTable.serviceProviderId, providerId),
		}));
		if (!current) throw new Error("Unable to create provider page content.");
		const [revision] = await tx.insert(providerPageContentRevisionTable).values({
			serviceProviderId: providerId,
			revisionNumber: 1,
			about: provider.description?.trim() ?? "",
			approach: "",
			faqs: DEFAULT_PROVIDER_FAQS,
		}).onConflictDoNothing().returning();
		const seeded = revision ?? (await tx.query.providerPageContentRevisionTable.findFirst({
			where: and(
				eq(providerPageContentRevisionTable.serviceProviderId, providerId),
				eq(providerPageContentRevisionTable.revisionNumber, 1),
			),
		}));
		if (!seeded) throw new Error("Unable to create initial page content revision.");
		if (!current.liveRevisionId) {
			await tx.update(providerPageContentTable)
				.set({ liveRevisionId: seeded.id })
				.where(eq(providerPageContentTable.id, current.id));
		}
		return { ...current, liveRevisionId: current.liveRevisionId ?? seeded.id };
	});
}

export async function getLiveProviderPageContent(headers: Headers, serviceSlug: string): Promise<ProviderPageContentRevision> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const document = await ensurePageContent(providerId);
	const revision = await db.query.providerPageContentRevisionTable.findFirst({
		where: and(
			eq(providerPageContentRevisionTable.id, document.liveRevisionId ?? ""),
			eq(providerPageContentRevisionTable.serviceProviderId, providerId),
		),
	});
	if (!revision) throw new Error("Live page content revision not found.");
	return revision;
}

export async function getProviderPageContentEditorData(headers: Headers, serviceSlug: string): Promise<ProviderPageContentEditorData> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const live = await getLiveProviderPageContent(headers, serviceSlug);
	const [revisions, stats] = await Promise.all([
		db.select().from(providerPageContentRevisionTable)
			.where(eq(providerPageContentRevisionTable.serviceProviderId, providerId))
			.orderBy(desc(providerPageContentRevisionTable.revisionNumber)),
		db.select({
			id: serviceStatDefinitionTable.id,
			key: serviceStatDefinitionTable.key,
			label: serviceStatDefinitionTable.label,
			description: serviceStatDefinitionTable.description,
			value: serviceProviderStatTable.value,
		})
			.from(serviceStatDefinitionTable)
			.leftJoin(serviceProviderStatTable, and(
				eq(serviceProviderStatTable.statDefinitionId, serviceStatDefinitionTable.id),
				eq(serviceProviderStatTable.serviceProviderId, providerId),
			))
			.innerJoin(serviceProviderTable, eq(serviceProviderTable.serviceId, serviceStatDefinitionTable.serviceId))
			.where(eq(serviceProviderTable.id, providerId))
			.orderBy(asc(serviceStatDefinitionTable.sortOrder)),
	]);
	return { live, revisions, stats };
}

export async function listProviderPageContentRevisions(headers: Headers, serviceSlug: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await ensurePageContent(providerId);
	return db.select().from(providerPageContentRevisionTable)
		.where(eq(providerPageContentRevisionTable.serviceProviderId, providerId))
		.orderBy(desc(providerPageContentRevisionTable.revisionNumber));
}

export async function previewProviderPageContent(headers: Headers, serviceSlug: string, revisionId: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const revision = await db.query.providerPageContentRevisionTable.findFirst({
		where: and(
			eq(providerPageContentRevisionTable.id, revisionId),
			eq(providerPageContentRevisionTable.serviceProviderId, providerId),
		),
	});
	if (!revision) throw new Error("Page content revision not found.");
	return revision;
}

export async function saveProviderPageContent(headers: Headers, serviceSlug: string, input: ProviderPageContentInput) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const normalized = normalizeProviderPageContent(input);
	const document = await ensurePageContent(providerId);

	return db.transaction(async (tx) => {
		const [latest] = await tx
			.select({ revisionNumber: max(providerPageContentRevisionTable.revisionNumber) })
			.from(providerPageContentRevisionTable)
			.where(eq(providerPageContentRevisionTable.serviceProviderId, providerId));
		const [revision] = await tx.insert(providerPageContentRevisionTable).values({
			serviceProviderId: providerId,
			revisionNumber: Number(latest?.revisionNumber ?? 0) + 1,
			...normalized,
		}).returning();
		if (!revision) throw new Error("Unable to save page content.");
		await tx.update(providerPageContentTable)
			.set({ liveRevisionId: revision.id })
			.where(and(
				eq(providerPageContentTable.id, document.id),
				eq(providerPageContentTable.serviceProviderId, providerId),
			));
		return revision;
	});
}

export async function revertProviderPageContent(headers: Headers, serviceSlug: string, revisionId: string) {
	const revision = await previewProviderPageContent(headers, serviceSlug, revisionId);
	return saveProviderPageContent(headers, serviceSlug, {
		about: revision.about,
		approach: revision.approach,
		faqs: revision.faqs,
	});
}
