const PUBLIC_PROVIDER_ENTRY_SUFFIXES = new Set(["about", "onboarding", "onboarding-status", "presentation"]);

/**
 * True when `pathname`'s first segment names a real Service AND the path is
 * nested under it (`/$service/<suffix>`, e.g. `/osteopathy/dashboard`) —
 * matches on slug existence alone, regardless of that Service's status, so
 * an approved provider in a retired/deactivated Service still reaches their
 * own dashboard. `serviceSlugs` is every Service slug that has ever existed
 * (see `listKnownServiceSlugs`), not just currently-discoverable ones.
 *
 * A bare-root Service-slug URL (`/osteopathy`, no further path segments) is
 * deliberately EXCLUDED: since ticket 05 it renders that Service's public,
 * status-filtered directory page (`ServiceDirectoryPage`), not the
 * authenticated `ProviderAppShell` — see `src/routes/$service.tsx`'s
 * loader, which uses the identical segment-count check to make the same
 * bare-root-vs-nested distinction. The bare root should show normal site
 * chrome and should never require a provider session.
 */
export function isProviderRoutePath(pathname: string, serviceSlugs: ReadonlySet<string>): boolean {
  const segments = pathname.split("/").filter(Boolean);
  const segment = segments[0] ?? null;
  return segment !== null && segments.length > 1 && serviceSlugs.has(segment);
}

/**
 * The public pages a Service exposes at `/$service/<suffix>` — its about page,
 * the applicant's onboarding and status pages, and (for Services that have
 * one) a presentation — reachable without a provider session.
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

/**
 * True when `pathname` is a bare-root public username profile
 * (`/$username`) — a single path segment that isn't one of the static
 * top-level pages AND isn't a known Service slug. A bare-root known-Service-
 * slug URL (`/osteopathy`) is excluded here even though it's also a single
 * segment: since ticket 05 it's that Service's own public directory page
 * (`ServiceDirectoryPage`, rendered by `src/routes/$service.tsx`), which is
 * a distinct case from a username profile and needs normal site chrome,
 * not this route's "hide chrome" treatment.
 */
export function isPublicProfileRoute(pathname: string, serviceSlugs: ReadonlySet<string>) {
	const segments = pathname.split("/").filter(Boolean);
	if (segments.length !== 1) return false;
	const [segment] = segments;
	return !["sign-in", "about", "brand", "terms-and-conditions", "privacy-policy"].includes(segment)
    && !serviceSlugs.has(segment);
}
