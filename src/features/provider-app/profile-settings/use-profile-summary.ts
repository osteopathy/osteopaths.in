import { useQuery, useQueryClient } from "@tanstack/react-query";
import { profileSummaryQueryOptions, providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";
export const PROVIDER_PROFILE_SUMMARY_QUERY_KEY = providerAppQueryKeys.profileSummary;

export function useProviderProfileSummary(enabled: boolean) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const query = useQuery({
		...profileSummaryQueryOptions(service),
		enabled,
	});
	return {
		...query,
		invalidate: () => queryClient.invalidateQueries({ queryKey: PROVIDER_PROFILE_SUMMARY_QUERY_KEY }),
	};
}
