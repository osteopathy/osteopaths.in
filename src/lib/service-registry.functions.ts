import { createServerFn } from "@tanstack/react-start";
import { listKnownServiceSlugs } from "./service-registry.server";

/**
 * Every Service slug that has ever existed — public, non-sensitive data used
 * purely for client-side routing decisions (see `provider-access.ts`). No
 * session check: this is the same information every `/$service/*` URL
 * already exposes structurally.
 */
export const listServiceSlugsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<string[]> => listKnownServiceSlugs(),
);
