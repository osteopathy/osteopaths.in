import { and, asc, count, desc, eq, gt, inArray, isNotNull, lte, like, ne, or } from "drizzle-orm";
import { db } from "#/db";
import {
	articleProviderTable,
	articleTable,
	eventOrganizerTable,
	eventTable,
	serviceProviderAppointmentTable,
	serviceProviderCredentialTable,
	serviceProviderOfferingTable,
	serviceProviderPracticeLocationTable,
	serviceProviderSocialLinkTable,
	serviceProviderStatTable,
	serviceProviderTable,
	serviceProviderTestimonialTable,
	serviceTable,
	serviceStatDefinitionTable,
	providerPageContentRevisionTable,
	providerPageContentTable
} from "#/db/schema";
import type {
	OsteopathDirectoryFilters,
	OsteopathDirectoryResponse,
	OsteopathProfileResponse
} from "./types";
import { selectPublicSocialLinks } from "./public-social-links";
export {
	getPublicArticles,
	getPublicArticleById,
	getPublicArticleBySlug,
	getPublicRelatedArticles,
} from "./public-articles.server";

/**
 * A Service's directory (and every provider under it) is only browsable
 * client-facing while the Service is `active` or `retired` — `deactivated`
 * hides it entirely and `draft` never had a reachable directory to begin
 * with. See `serviceStatuses` in `#/db/schema/service/index.ts`.
 */
const DIRECTORY_VISIBLE_SERVICE_STATUSES = ["active", "retired"] as const;

function isMissingPageContentTableError(error: unknown): boolean {
	return error instanceof Error && error.message.includes("service_provider_page_content");
}

export async function getOsteopathDirectory(
	serviceSlug: string,
	filters: OsteopathDirectoryFilters
): Promise<OsteopathDirectoryResponse> {
	const q = (filters.q || "").trim();
	const country = (filters.country || "").trim();
	const state = (filters.state || "").trim();
	const city = (filters.city || "").trim();
	const pageSize = Math.min(Math.max(Math.trunc(filters.pageSize || 9), 1), 24);

	const baseConditions = [
		eq(serviceProviderTable.status, "active"),
		eq(serviceProviderTable.visibilityType, "public"),
		eq(serviceTable.slug, serviceSlug),
		inArray(serviceTable.status, DIRECTORY_VISIBLE_SERVICE_STATUSES)
	];

	if (country) {
		baseConditions.push(eq(serviceProviderTable.country, country));
	}

	if (state) {
		baseConditions.push(eq(serviceProviderTable.state, state));
	}

	if (city) {
		baseConditions.push(eq(serviceProviderTable.city, city));
	}

	if (q) {
		const pattern = `%${q}%`;
		baseConditions.push(
			or(
				like(serviceProviderTable.username, pattern),
				like(serviceProviderTable.placeName, pattern),
				like(serviceProviderTable.city, pattern),
				like(serviceProviderTable.description, pattern)
			)!
		);
	}

	const total = Number((await db
		.select({ count: count() })
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(...baseConditions)))[0]?.count || 0);
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const page = Math.min(Math.max(Math.trunc(filters.page || 1), 1), totalPages);

	const providers = await db
		.select({
			id: serviceProviderTable.id,
			username: serviceProviderTable.username,
			profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
			description: serviceProviderTable.description,
			placeName: serviceProviderTable.placeName,
			city: serviceProviderTable.city,
			state: serviceProviderTable.state,
			country: serviceProviderTable.country,
			yearsOfExperience: serviceProviderTable.yearsOfExperience,
			rating: serviceProviderTable.rating,
			opensAt: serviceProviderTable.opensAt,
			closesAt: serviceProviderTable.closesAt,
			workingDays: serviceProviderTable.workingDays
		})
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(...baseConditions))
		.orderBy(asc(serviceProviderTable.username))
		.limit(pageSize)
		.offset((page - 1) * pageSize);

	return { providers, page, pageSize, total, totalPages };
}

/**
 * Public usernames visible for a sitemap/discovery listing. With no
 * `serviceSlug`, returns every publicly-visible provider across every
 * visible Service; passing a slug scopes it to that one Service.
 */
export async function getPublicOsteopathUsernames(serviceSlug?: string): Promise<string[]> {
	const conditions = [
		eq(serviceProviderTable.status, "active"),
		eq(serviceProviderTable.visibilityType, "public"),
		inArray(serviceTable.status, DIRECTORY_VISIBLE_SERVICE_STATUSES)
	];

	if (serviceSlug) {
		conditions.push(eq(serviceTable.slug, serviceSlug));
	}

	const providers = await db
		.select({ username: serviceProviderTable.username })
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(and(...conditions));

	return providers.map(({ username }) => username);
}

export async function getOsteopathProfileByUsername(
	username: string
): Promise<OsteopathProfileResponse | null> {
	const provider = await db
		.select({
			id: serviceProviderTable.id,
			serviceId: serviceProviderTable.serviceId,
			serviceSlug: serviceTable.slug,
			serviceName: serviceTable.name,
			username: serviceProviderTable.username,
			visibilityType: serviceProviderTable.visibilityType,
			profilePhotoUrl: serviceProviderTable.profilePhotoUrl,
			description: serviceProviderTable.description,
			placeName: serviceProviderTable.placeName,
			street: serviceProviderTable.street,
			city: serviceProviderTable.city,
			state: serviceProviderTable.state,
			country: serviceProviderTable.country,
			supportPhone: serviceProviderTable.supportPhone,
			whatsappNumber: serviceProviderTable.whatsappNumber,
			supportEmail: serviceProviderTable.supportEmail,
			yearsOfExperience: serviceProviderTable.yearsOfExperience,
			rating: serviceProviderTable.rating,
			bookingLink: serviceProviderTable.bookingLink,
			googleMapLink: serviceProviderTable.googleMapLink,
			opensAt: serviceProviderTable.opensAt,
			closesAt: serviceProviderTable.closesAt,
			workingDays: serviceProviderTable.workingDays,
			timezone: serviceProviderTable.timezone,
			approvalMode: serviceProviderTable.approvalMode,
			bookingVerificationMode: serviceProviderTable.bookingVerificationMode,
			bookingDeliveryMode: serviceProviderTable.bookingDeliveryMode
		})
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(
			and(
				eq(serviceProviderTable.username, username),
				eq(serviceProviderTable.status, "active"),
				ne(serviceProviderTable.visibilityType, "private"),
				// Usernames are global, not nested under a Service segment in the
				// URL, so this resolves against whichever Service the provider
				// actually belongs to rather than a hardcoded slug. Still gated by
				// the owning Service's status so a deactivated Service's provider
				// is unreachable here too, matching the directory listing.
				inArray(serviceTable.status, DIRECTORY_VISIBLE_SERVICE_STATUSES)
			)
		)
		.limit(1);

	if (!provider[0]) {
		return null;
	}

	const providerId = provider[0].id;

	const [locations, offerings, credentials, testimonials, socialLinks, configuredStats, appointmentCount, articles, events] = await Promise.all([
		db
			.select({
				id: serviceProviderPracticeLocationTable.id,
				name: serviceProviderPracticeLocationTable.name,
				street: serviceProviderPracticeLocationTable.street,
				city: serviceProviderPracticeLocationTable.city,
				state: serviceProviderPracticeLocationTable.state,
				postalCode: serviceProviderPracticeLocationTable.postalCode,
				country: serviceProviderPracticeLocationTable.country,
				supportPhone: serviceProviderPracticeLocationTable.supportPhone,
				googleMapLink: serviceProviderPracticeLocationTable.googleMapLink,
				isPrimary: serviceProviderPracticeLocationTable.isPrimary,
			})
			.from(serviceProviderPracticeLocationTable)
			.where(
				and(
					eq(serviceProviderPracticeLocationTable.serviceProviderId, providerId),
					eq(serviceProviderPracticeLocationTable.isActive, true),
				),
			)
			.orderBy(desc(serviceProviderPracticeLocationTable.isPrimary), asc(serviceProviderPracticeLocationTable.name)),
		db
			.select({
				id: serviceProviderOfferingTable.id,
				name: serviceProviderOfferingTable.name,
				description: serviceProviderOfferingTable.description,
				durationMinutes: serviceProviderOfferingTable.durationMinutes,
				price: serviceProviderOfferingTable.price,
				isPriceSharedByProvider: serviceProviderOfferingTable.isPriceSharedByProvider,
				currency: serviceProviderOfferingTable.currency,
				sortOrder: serviceProviderOfferingTable.sortOrder
			})
			.from(serviceProviderOfferingTable)
			.where(eq(serviceProviderOfferingTable.serviceProviderId, providerId))
			.orderBy(asc(serviceProviderOfferingTable.sortOrder)),
		db
			.select({
				id: serviceProviderCredentialTable.id,
				title: serviceProviderCredentialTable.title,
				description: serviceProviderCredentialTable.description,
				issuerName: serviceProviderCredentialTable.issuerName,
				evidenceUrl: serviceProviderCredentialTable.evidenceUrl,
				isPublic: serviceProviderCredentialTable.isPublic,
				sortOrder: serviceProviderCredentialTable.sortOrder
			})
			.from(serviceProviderCredentialTable)
			.where(
				and(
					eq(serviceProviderCredentialTable.serviceProviderId, providerId),
					eq(serviceProviderCredentialTable.isPublic, true)
				)
			)
			.orderBy(asc(serviceProviderCredentialTable.sortOrder)),
		db
			.select({
				id: serviceProviderTestimonialTable.id,
				kind: serviceProviderTestimonialTable.kind,
				patientName: serviceProviderTestimonialTable.patientName,
				patientPhoto: serviceProviderTestimonialTable.patientPhoto,
				message: serviceProviderTestimonialTable.message,
				videoUrl: serviceProviderTestimonialTable.videoUrl,
				sortOrder: serviceProviderTestimonialTable.sortOrder
			})
			.from(serviceProviderTestimonialTable)
			.where(eq(serviceProviderTestimonialTable.serviceProviderId, providerId))
			.orderBy(asc(serviceProviderTestimonialTable.sortOrder)),
		db
			.select({
				platform: serviceProviderSocialLinkTable.platform,
				url: serviceProviderSocialLinkTable.url,
			})
			.from(serviceProviderSocialLinkTable)
			.where(eq(serviceProviderSocialLinkTable.serviceProviderId, providerId))
			.orderBy(asc(serviceProviderSocialLinkTable.sortOrder)),
		db
			.select({
				id: serviceStatDefinitionTable.id,
				key: serviceStatDefinitionTable.key,
				label: serviceStatDefinitionTable.label,
				description: serviceStatDefinitionTable.description,
				value: serviceProviderStatTable.value,
			})
			.from(serviceStatDefinitionTable)
			.leftJoin(
				serviceProviderStatTable,
				and(
					eq(serviceProviderStatTable.statDefinitionId, serviceStatDefinitionTable.id),
					eq(serviceProviderStatTable.serviceProviderId, providerId),
				),
			)
			.where(eq(serviceStatDefinitionTable.serviceId, provider[0].serviceId))
			.orderBy(asc(serviceStatDefinitionTable.sortOrder)),
		db
			.select({ count: count() })
			.from(serviceProviderAppointmentTable)
			.where(eq(serviceProviderAppointmentTable.serviceProviderId, providerId)),
		db
			.select({
				id: articleTable.id,
				slug: articleTable.slug,
				title: articleTable.title,
				excerpt: articleTable.excerpt,
				coverImage: articleTable.coverImage,
				publishedAt: articleTable.publishedAt,
				readingTimeMinutes: articleTable.readingTimeMinutes,
			})
			.from(articleTable)
			.innerJoin(articleProviderTable, eq(articleProviderTable.articleId, articleTable.id))
			.where(
				and(
					eq(articleProviderTable.providerId, providerId),
					eq(articleTable.status, "published"),
					isNotNull(articleTable.publishedAt),
					lte(articleTable.publishedAt, new Date()),
				),
			)
			.orderBy(desc(articleTable.publishedAt), desc(articleTable.id))
			.limit(3),
		db
			.select({
				id: eventTable.id,
				slug: eventTable.slug,
				title: eventTable.title,
				description: eventTable.description,
				eventType: eventTable.eventType,
				format: eventTable.format,
				startsAt: eventTable.startsAt,
				endsAt: eventTable.endsAt,
				timezone: eventTable.timezone,
				venueName: eventTable.venueName,
				isFree: eventTable.isFree,
				price: eventTable.price,
				currency: eventTable.currency,
			})
			.from(eventTable)
			.innerJoin(eventOrganizerTable, eq(eventOrganizerTable.eventId, eventTable.id))
			.where(
				and(
					eq(eventOrganizerTable.serviceProviderId, providerId),
					eq(eventOrganizerTable.isPubliclyListed, true),
					eq(eventTable.status, "published"),
					eq(eventTable.isPublic, true),
					gt(eventTable.endsAt, new Date()),
				),
			)
			.orderBy(asc(eventTable.startsAt))
			.limit(3),
	]);
	let pageContentRows: Array<{
			about: string;
			approach: string;
			faqs: Array<{ question: string; answer: string }>;
	}> = [];
	try {
			pageContentRows = await db
				.select({
					about: providerPageContentRevisionTable.about,
					approach: providerPageContentRevisionTable.approach,
					faqs: providerPageContentRevisionTable.faqs,
				})
				.from(providerPageContentTable)
				.innerJoin(
					providerPageContentRevisionTable,
					eq(providerPageContentRevisionTable.id, providerPageContentTable.liveRevisionId),
				)
				.where(eq(providerPageContentTable.serviceProviderId, providerId))
				.limit(1);
	} catch (error) {
			if (!isMissingPageContentTableError(error)) {
				throw error;
			}
	}

	const precomputedStats = [
		{
			id: `${providerId}-years-experience`,
			key: "years_of_experience",
			label: "Years experience",
			description: "Years of professional experience.",
			value: provider[0].yearsOfExperience === null ? null : `${provider[0].yearsOfExperience}+`,
		},
		{
			id: `${providerId}-total-appointments`,
			key: "total_appointments",
			label: "Total appointments",
			description: "Appointments recorded for this practice.",
			value: `${Number(appointmentCount[0]?.count ?? 0)}`,
		},
		{
			id: `${providerId}-total-testimonials`,
			key: "total_testimonials",
			label: "Total testimonials",
			description: "Testimonials shared by clients.",
			value: `${testimonials.length}`,
		},
	];
	const stats = [
		...precomputedStats,
		...configuredStats.filter(
			(stat) => !precomputedStats.some((fallback) => fallback.key === stat.key),
		),
	];

	return {
		provider: provider[0],
		locations,
		offerings,
		credentials,
		testimonials,
		socialLinks: selectPublicSocialLinks(socialLinks),
		stats,
		pageContent: pageContentRows[0] ?? null,
		articles,
		events,
	};
}
