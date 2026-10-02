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
			durationMinutes: +`${service.duration}`,
			price: +`${service.price}`,
			isPriceSharedByProvider: false,
			currency: service.currency,
			sortOrder: index + 1,
		})),
	];
}
