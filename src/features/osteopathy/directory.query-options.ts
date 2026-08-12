import { queryOptions } from "@tanstack/react-query";
import { getOsteopathDirectoryFn, getOsteopathProfileByUsernameFn } from "./directory.functions";
import type { OsteopathDirectoryFilters, OsteopathDirectoryResponse, OsteopathProfileResponse } from "./types";
export {
	publicArticlesQueryOptions,
	publicProviderArticlesQueryOptions,
	publicArticleByIdQueryOptions,
	publicArticleQueryOptions,
} from "./public-articles";

export const publicProfileQueryKey = (username: string) =>
	["osteopaths", "profile", username] as const;

export function publicProfileQueryOptions(username: string) {
	return queryOptions<OsteopathProfileResponse | null>({
		queryKey: publicProfileQueryKey(username),
		queryFn: () => getOsteopathProfileByUsernameFn({ data: { username } }),
		retry: false,
		staleTime: 60_000,
	});
}

export function osteopathDirectoryQueryOptions(filters: OsteopathDirectoryFilters = {}) {
	return queryOptions<OsteopathDirectoryResponse>({
		queryKey: ["osteopathy-directory", filters] as const,
		queryFn: () => getOsteopathDirectoryFn({ data: filters }),
		staleTime: 60_000,
	});
}
