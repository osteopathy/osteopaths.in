import { and, asc, eq, like, or } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderCredentialTable,
	serviceProviderOfferingTable,
	serviceProviderSocialLinkTable,
	serviceProviderTable,
	serviceProviderTestimonialTable,
	serviceTable
} from "#/db/schema";
import type {
	OsteopathDirectoryFilters,
	OsteopathDirectoryResponse,
	OsteopathProfileResponse
} from "./types";
import { selectPublicSocialLinks } from "./public-social-links";

const OSTEOPATHY_SLUG = "osteopathy";

export async function getOsteopathDirectory(
	filters: OsteopathDirectoryFilters
): Promise<OsteopathDirectoryResponse> {
	const q = (filters.q || "").trim();
	const country = (filters.country || "").trim();
	const state = (filters.state || "").trim();
	const city = (filters.city || "").trim();

	const baseConditions = [
		eq(serviceProviderTable.status, "active"),
		eq(serviceProviderTable.isPublic, true),
		eq(serviceTable.slug, OSTEOPATHY_SLUG)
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

	const providers = await db
		.select({
			id: serviceProviderTable.id,
			username: serviceProviderTable.username,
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
		.where(and(...baseConditions));

	return { providers };
}

export async function getPublicOsteopathUsernames(): Promise<string[]> {
	const providers = await db
		.select({ username: serviceProviderTable.username })
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(
			and(
				eq(serviceProviderTable.status, "active"),
				eq(serviceProviderTable.isPublic, true),
				eq(serviceTable.slug, OSTEOPATHY_SLUG)
			)
		);

	return providers.map(({ username }) => username);
}

export async function getOsteopathProfileByUsername(
	username: string
): Promise<OsteopathProfileResponse | null> {
	const provider = await db
		.select({
			id: serviceProviderTable.id,
			username: serviceProviderTable.username,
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
			bookingDeliveryMode: serviceProviderTable.bookingDeliveryMode
		})
		.from(serviceProviderTable)
		.innerJoin(serviceTable, eq(serviceProviderTable.serviceId, serviceTable.id))
		.where(
			and(
				eq(serviceProviderTable.username, username),
				eq(serviceProviderTable.status, "active"),
				eq(serviceProviderTable.isPublic, true),
				eq(serviceTable.slug, OSTEOPATHY_SLUG)
			)
		)
		.limit(1);

	if (!provider[0]) {
		return null;
	}

	const providerId = provider[0].id;

	const [offerings, credentials, testimonials, socialLinks] = await Promise.all([
		db
			.select({
				id: serviceProviderOfferingTable.id,
				name: serviceProviderOfferingTable.name,
				description: serviceProviderOfferingTable.description,
				durationMinutes: serviceProviderOfferingTable.durationMinutes,
				price: serviceProviderOfferingTable.price,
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
			.orderBy(asc(serviceProviderSocialLinkTable.sortOrder))
	]);

	return {
		provider: provider[0],
		offerings,
		credentials,
		testimonials,
		socialLinks: selectPublicSocialLinks(socialLinks),
	};
}
