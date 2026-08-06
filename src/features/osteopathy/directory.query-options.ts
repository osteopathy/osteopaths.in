import { queryOptions } from "@tanstack/react-query";
import { getOsteopathProfileByUsernameFn } from "./directory.functions";
import type { OsteopathProfileResponse } from "./types";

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
