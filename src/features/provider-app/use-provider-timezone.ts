import { useProviderProfileSummary } from "./profile-settings/use-profile-summary";

/** The signed-in provider's time zone, or undefined while their profile loads. */
export function useProviderTimezone() {
	return useProviderProfileSummary(true).data?.timezone;
}
