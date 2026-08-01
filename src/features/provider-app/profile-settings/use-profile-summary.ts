import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getProviderProfileSummaryFn } from "#/features/osteopathy/provider-profile.functions";

export const PROVIDER_PROFILE_SUMMARY_QUERY_KEY = ["provider-app", "profile-summary"] as const;

export function useProviderProfileSummary(enabled: boolean) {
	const getProfile = useServerFn(getProviderProfileSummaryFn);
	return useQuery({
		queryKey: PROVIDER_PROFILE_SUMMARY_QUERY_KEY,
		queryFn: () => getProfile(),
		enabled,
	});
}
