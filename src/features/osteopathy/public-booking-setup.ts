export type PublicBookingSetupState = "ready" | "offerings_missing";

export function publicBookingSetupState(offerings: Array<{ id: string }>): PublicBookingSetupState {
	return offerings.length ? "ready" : "offerings_missing";
}

export function resolvePublicBookingContact({
	providerSupportPhone,
	primaryLocationSupportPhone,
	supportEmail,
}: {
	providerSupportPhone: string | null;
	primaryLocationSupportPhone: string | null | undefined;
	supportEmail: string | null;
}) {
	return {
		supportPhone: providerSupportPhone ?? primaryLocationSupportPhone ?? null,
		supportEmail,
	};
}
