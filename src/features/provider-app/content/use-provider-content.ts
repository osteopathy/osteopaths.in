import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useProviderServiceParam } from "../use-provider-service-param";
import { getProviderContentFn } from "./functions";

export const providerContentQueryKey = (service: string) => ["provider-app", "content", service] as const;

export function useProviderContent() {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const query = useQuery(
		queryOptions({
			queryKey: providerContentQueryKey(service),
			queryFn: () => getProviderContentFn({ data: { service } }),
		}),
	);
	return {
		...query,
		invalidate: () => queryClient.invalidateQueries({ queryKey: providerContentQueryKey(service) }),
	};
}
