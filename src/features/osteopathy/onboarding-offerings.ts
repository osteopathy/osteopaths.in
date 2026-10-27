export const DEFAULT_ONBOARDING_OFFERING = {
	name: "Osteopathy Consultation",
	description: null,
	durationMinutes: 60,
	price: 0,
	isPriceSharedByProvider: true,
	currency: "INR",
	sortOrder: 0,
} as const;

type OnboardingService = {
	name: string;
	description?: string;
	duration: string | number;
	price: string | number;
	currency: string;
};

type DefaultOfferingInput = { name: string; durationMinutes: number; price: number };

/** A blank, zero or non-numeric duration would give an Offering no length, so it falls back to the default. */
function positiveMinutes(value: string | number) {
	const minutes = Number(value);
	return Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_ONBOARDING_OFFERING.durationMinutes;
}

/** `defaultOffering` is the Service's own (see resolveDefaultOffering); without it, the legacy osteopathy default is used. */
export function buildOnboardingOfferings(
	serviceProviderId: string,
	services: OnboardingService[],
	defaultOffering?: DefaultOfferingInput,
) {
	return [
		{
			serviceProviderId,
			...DEFAULT_ONBOARDING_OFFERING,
			...defaultOffering,
		},
		...services.map((service, index) => ({
			serviceProviderId,
			name: service.name,
			description: service.description,
			durationMinutes: positiveMinutes(service.duration),
			price: +`${service.price}`,
			isPriceSharedByProvider: false,
			currency: service.currency,
			sortOrder: index + 1,
		})),
	];
}
