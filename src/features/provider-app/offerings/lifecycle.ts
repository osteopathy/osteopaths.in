export function requiresPublicBookingPauseConfirmation(offeringCount: number) {
	return offeringCount === 1;
}
