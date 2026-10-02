import { and, asc, eq } from "drizzle-orm";
import { db } from "#/db";
import { serviceProviderSocialLinkTable, serviceProviderTestimonialTable } from "#/db/schema";
import { requireOsteopathyProvider } from "../provider-access.server";
import { reorderIds, validateSocialLink, validateTestimonial, type SocialLinkInput, type TestimonialInput } from "./validation";

export type ProviderContent = {
	testimonials: Array<{
		id: string;
		kind: "text" | "video";
		patientName: string;
		patientPhoto: string | null;
		message: string | null;
		videoUrl: string | null;
	}>;
	socialLinks: Array<{ id: string; platform: string; url: string }>;
};

export async function getProviderContent(headers: Headers, serviceSlug: string): Promise<ProviderContent> {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const [testimonials, socialLinks] = await Promise.all([
		db
			.select({
				id: serviceProviderTestimonialTable.id,
				kind: serviceProviderTestimonialTable.kind,
				patientName: serviceProviderTestimonialTable.patientName,
				patientPhoto: serviceProviderTestimonialTable.patientPhoto,
				message: serviceProviderTestimonialTable.message,
				videoUrl: serviceProviderTestimonialTable.videoUrl,
			})
			.from(serviceProviderTestimonialTable)
			.where(eq(serviceProviderTestimonialTable.serviceProviderId, providerId))
			.orderBy(asc(serviceProviderTestimonialTable.sortOrder)),
		db
			.select({
				id: serviceProviderSocialLinkTable.id,
				platform: serviceProviderSocialLinkTable.platform,
				url: serviceProviderSocialLinkTable.url,
			})
			.from(serviceProviderSocialLinkTable)
			.where(eq(serviceProviderSocialLinkTable.serviceProviderId, providerId))
			.orderBy(asc(serviceProviderSocialLinkTable.sortOrder)),
	]);
	return { testimonials, socialLinks };
}

export async function upsertTestimonial(headers: Headers, serviceSlug: string, input: TestimonialInput) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const problem = validateTestimonial(input);
	if (problem) throw new Error(problem);

	const values = {
		patientName: input.patientName.trim(),
		patientPhoto: input.kind === "text" ? input.patientPhoto?.trim() || null : null,
		message: input.kind === "text" ? input.message?.trim() || null : null,
		videoUrl: input.kind === "video" ? input.videoUrl?.trim() || null : null,
	};

	if (input.id) {
		const existing = await db.query.serviceProviderTestimonialTable.findFirst({
			where: and(eq(serviceProviderTestimonialTable.id, input.id), eq(serviceProviderTestimonialTable.serviceProviderId, providerId)),
			columns: { id: true, kind: true },
		});
		if (!existing) throw new Error("Testimonial not found.");
		// A testimonial stays written or video; its kind never changes.
		await db
			.update(serviceProviderTestimonialTable)
			.set({ ...values, kind: existing.kind })
			.where(eq(serviceProviderTestimonialTable.id, input.id));
		return { ok: true as const };
	}

	const sortOrder = (await db.query.serviceProviderTestimonialTable.findMany({
		where: eq(serviceProviderTestimonialTable.serviceProviderId, providerId),
		columns: { id: true },
	})).length;
	await db.insert(serviceProviderTestimonialTable).values({ serviceProviderId: providerId, kind: input.kind, sortOrder, ...values });
	return { ok: true as const };
}

export async function deleteTestimonial(headers: Headers, serviceSlug: string, id: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await db
		.delete(serviceProviderTestimonialTable)
		.where(and(eq(serviceProviderTestimonialTable.id, id), eq(serviceProviderTestimonialTable.serviceProviderId, providerId)));
	return { ok: true as const };
}

export async function upsertSocialLink(headers: Headers, serviceSlug: string, input: SocialLinkInput) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const problem = validateSocialLink(input);
	if (problem) throw new Error(problem);
	const values = { platform: input.platform, url: input.url.trim() };

	if (input.id) {
		const existing = await db.query.serviceProviderSocialLinkTable.findFirst({
			where: and(eq(serviceProviderSocialLinkTable.id, input.id), eq(serviceProviderSocialLinkTable.serviceProviderId, providerId)),
			columns: { id: true },
		});
		if (!existing) throw new Error("Link not found.");
		await db.update(serviceProviderSocialLinkTable).set(values).where(eq(serviceProviderSocialLinkTable.id, input.id));
		return { ok: true as const };
	}

	const sortOrder = (await db.query.serviceProviderSocialLinkTable.findMany({
		where: eq(serviceProviderSocialLinkTable.serviceProviderId, providerId),
		columns: { id: true },
	})).length;
	await db.insert(serviceProviderSocialLinkTable).values({ serviceProviderId: providerId, sortOrder, ...values });
	return { ok: true as const };
}

export async function deleteSocialLink(headers: Headers, serviceSlug: string, id: string) {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	await db
		.delete(serviceProviderSocialLinkTable)
		.where(and(eq(serviceProviderSocialLinkTable.id, id), eq(serviceProviderSocialLinkTable.serviceProviderId, providerId)));
	return { ok: true as const };
}

export async function moveSocialLink(headers: Headers, serviceSlug: string, id: string, direction: "up" | "down") {
	const { providerId } = await requireOsteopathyProvider(headers, serviceSlug);
	const links = await db.query.serviceProviderSocialLinkTable.findMany({
		where: eq(serviceProviderSocialLinkTable.serviceProviderId, providerId),
		columns: { id: true },
		orderBy: [asc(serviceProviderSocialLinkTable.sortOrder)],
	});
	const order = reorderIds(links.map((link) => link.id), id, direction);
	await db.transaction(async (tx) => {
		for (const [sortOrder, linkId] of order.entries()) {
			await tx.update(serviceProviderSocialLinkTable).set({ sortOrder }).where(eq(serviceProviderSocialLinkTable.id, linkId));
		}
	});
	return { ok: true as const };
}
