import { useParams } from "@tanstack/react-router";

/**
 * Returns the active Service slug from the `/$service` route segment.
 *
 * Every provider-app screen renders inside that segment (see
 * `src/routes/$service.tsx`), so this is always available wherever it's used.
 */
export function useProviderServiceParam(): string {
	return useParams({ from: "/$service" }).service;
}
