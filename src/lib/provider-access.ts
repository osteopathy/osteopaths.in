const PUBLIC_PROVIDER_ENTRY_SUFFIXES = new Set(["about", "onboarding", "onboarding-status"]);

function firstPathSegment(pathname: string): string | null {
  const segments = pathname.split("/").filter(Boolean);
  return segments[0] ?? null;
}

/**
 * True when `pathname`'s first segment names a real Service — matches on
 * slug existence alone, regardless of that Service's status, so an approved
 * provider in a retired/deactivated Service still reaches their own
 * dashboard. `serviceSlugs` is every Service slug that has ever existed
 * (see `listKnownServiceSlugs`), not just currently-discoverable ones.
 */
export function isProviderRoutePath(pathname: string, serviceSlugs: ReadonlySet<string>): boolean {
  const segment = firstPathSegment(pathname);
  return segment !== null && serviceSlugs.has(segment);
}

/**
 * The three public entry pages every Service exposes at `/$service/<suffix>`
 * — reachable without a provider session.
 */
export function isPublicProviderEntryPath(pathname: string, serviceSlugs: ReadonlySet<string>): boolean {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length !== 2) return false;
  const [service, suffix] = segments;
  return serviceSlugs.has(service) && PUBLIC_PROVIDER_ENTRY_SUFFIXES.has(suffix);
}

export function shouldRequireProviderSession(pathname: string, serviceSlugs: ReadonlySet<string>): boolean {
  return isProviderRoutePath(pathname, serviceSlugs) && !isPublicProviderEntryPath(pathname, serviceSlugs);
}

export function isPublicProfileRoute(pathname: string) {
	return !["/sign-in", "/about", "/brand", "/terms-and-conditions", "/privacy-policy"].includes(pathname)
    && pathname.split("/").filter(Boolean).length === 1;
}
