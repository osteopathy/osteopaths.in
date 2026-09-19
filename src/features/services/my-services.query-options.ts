import { queryOptions } from "@tanstack/react-query";
import { getMyServicesFn } from "./my-services.functions";
import type { MyServiceEntry } from "./my-services.server";

export const myServicesQueryKey = (userId: string | null) => ["services", "mine", userId] as const;

export function myServicesQueryOptions(userId: string | null) {
	return queryOptions<MyServiceEntry[]>({
		queryKey: myServicesQueryKey(userId),
		queryFn: () => getMyServicesFn(),
		enabled: Boolean(userId),
		staleTime: 30_000,
	});
}
