import { and, asc, eq } from "drizzle-orm";
import { db } from "#/db";
import {
	serviceProviderCredentialTable,
	serviceProviderOfferingTable,
	serviceProviderSocialLinkTable,
	serviceProviderTable,
	serviceProviderTestimonialTable,
	serviceTable,
} from "#/db/schema";
import { auth } from "#/lib/auth";
import type {
	MyOsteopathProfileResponse,
	UpdateMyOsteopathProfileInput,
	UpdateMyOsteopathProfileResponse,
} from "./types";

const OSTEOPATHY_SLUG = "osteopathy";

function sanitizeUsername(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "") || "osteopath";
}

async function requireUser(headers: Headers) {
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}

	return session.user;
}

async function resolveServiceId() {
	const service = await db.query.serviceTable.findFirst({
		where: eq(serviceTable.slug, OSTEOPATHY_SLUG),
	});

	if (!service) {
		throw new Error("Osteopathy service is not configured.");
	}

	return service.id;
}

async function getOwnedProvider(userId: string, serviceId: string) {
	const provider = await db.query.serviceProviderTable.findFirst({
		where: and(
			eq(serviceProviderTable.userId, userId),
			eq(serviceProviderTable.serviceId, serviceId),
		),
	});

	if (!provider) {
		throw new Error("No provider profile found. Complete onboarding first.");
	}

	return provider;
}

export async function getMyOsteopathProfile(headers: Headers): Promise<MyOsteopathProfileResponse> {
	const user = await requireUser(headers);
	const serviceId = await resolveServiceId();
	const provider = await getOwnedProvider(user.id, serviceId);

	const [offerings, credentials, testimonials, socialLinks] = await Promise.all([
		db
			.select({
				id: serviceProviderOfferingTable.id,
				name: serviceProviderOfferingTable.name,
				description: serviceProviderOfferingTable.description,
				durationMinutes: serviceProviderOfferingTable.durationMinutes,
				price: serviceProviderOfferingTable.price,
				currency: serviceProviderOfferingTable.currency,
			})
			.from(serviceProviderOfferingTable)
			.where(eq(serviceProviderOfferingTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderOfferingTable.sortOrder)),
		db
			.select({
				id: serviceProviderCredentialTable.id,
				title: serviceProviderCredentialTable.title,
				issuerName: serviceProviderCredentialTable.issuerName,
				evidenceUrl: serviceProviderCredentialTable.evidenceUrl,
				isPublic: serviceProviderCredentialTable.isPublic,
			})
			.from(serviceProviderCredentialTable)
			.where(eq(serviceProviderCredentialTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderCredentialTable.sortOrder)),
		db
			.select({
				id: serviceProviderTestimonialTable.id,
				kind: serviceProviderTestimonialTable.kind,
				patientName: serviceProviderTestimonialTable.patientName,
			})
			.from(serviceProviderTestimonialTable)
			.where(eq(serviceProviderTestimonialTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderTestimonialTable.sortOrder)),
		db
			.select({
				id: serviceProviderSocialLinkTable.id,
				platform: serviceProviderSocialLinkTable.platform,
				url: serviceProviderSocialLinkTable.url,
			})
			.from(serviceProviderSocialLinkTable)
			.where(eq(serviceProviderSocialLinkTable.serviceProviderId, provider.id))
			.orderBy(asc(serviceProviderSocialLinkTable.sortOrder)),
	]);

	return {
		provider: {
			id: provider.id,
			username: provider.username,
			placeName: provider.placeName,
			description: provider.description,
			profilePhotoUrl: provider.profilePhotoUrl,
			street: provider.street,
			city: provider.city,
			state: provider.state,
			postalCode: provider.postalCode,
			country: provider.country,
			supportPhone: provider.supportPhone,
			supportEmail: provider.supportEmail,
			yearsOfExperience: provider.yearsOfExperience,
			bookingLink: provider.bookingLink,
			googleMapLink: provider.googleMapLink,
			timezone: provider.timezone,
			opensAt: provider.opensAt,
			closesAt: provider.closesAt,
			workingDays: provider.workingDays,
			status: provider.status,
		},
		offerings,
		credentials,
		testimonials,
		socialLinks,
	};
}

export async function updateMyOsteopathProfile(
	headers: Headers,
	input: UpdateMyOsteopathProfileInput,
): Promise<UpdateMyOsteopathProfileResponse> {
	const user = await requireUser(headers);
	const serviceId = await resolveServiceId();
	const provider = await getOwnedProvider(user.id, serviceId);
	const username = sanitizeUsername(input.username);

	const usernameOwner = await db.query.serviceProviderTable.findFirst({
		where: eq(serviceProviderTable.username, username),
	});

	if (usernameOwner && usernameOwner.id !== provider.id) {
		throw new Error("Username is already taken.");
	}

	const updated = (
		await db
			.update(serviceProviderTable)
			.set({
				username,
				placeName: input.placeName?.trim() || null,
				description: input.description?.trim() || null,
				profilePhotoUrl: input.profilePhotoUrl?.trim() || null,
				street: input.street.trim(),
				city: input.city.trim(),
				state: input.state.trim(),
				postalCode: input.postalCode?.trim() || null,
				country: input.country.trim(),
				supportPhone: input.supportPhone.trim(),
				supportEmail: input.supportEmail.trim(),
				yearsOfExperience: input.yearsOfExperience,
				bookingLink: input.bookingLink?.trim() || null,
				googleMapLink: input.googleMapLink?.trim() || null,
				timezone: input.timezone.trim(),
				opensAt: input.opensAt.trim(),
				closesAt: input.closesAt.trim(),
				workingDays: input.workingDays,
				status: "active",
			})
			.where(eq(serviceProviderTable.id, provider.id))
			.returning({
				id: serviceProviderTable.id,
				username: serviceProviderTable.username,
			})
	)[0];

	return {
		ok: true,
		provider: updated,
	};
}
