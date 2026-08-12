export function requiresBookingConfigurationPauseConfirmation(
	currentEnabledOfferingIds: string[],
	nextEnabledOfferingIds: string[],
) {
	return currentEnabledOfferingIds.length > 0 && nextEnabledOfferingIds.length === 0;
}
