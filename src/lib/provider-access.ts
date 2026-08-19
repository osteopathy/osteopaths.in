export const PUBLIC_PROVIDER_ENTRY_PATHS = new Set([
  "/osteopathy/about",
  "/osteopathy/onboarding",
  "/osteopathy/onboarding-status",
]);

export function isProviderRoutePath(pathname: string) {
  return pathname === "/osteopathy" || pathname.startsWith("/osteopathy/");
}

export function isPublicProviderEntryPath(pathname: string) {
  return PUBLIC_PROVIDER_ENTRY_PATHS.has(pathname);
}

export function shouldRequireProviderSession(pathname: string) {
  return isProviderRoutePath(pathname) && !isPublicProviderEntryPath(pathname);
}

export function isPublicProfileRoute(pathname: string) {
	return !["/sign-in", "/about", "/brand", "/terms-and-conditions", "/privacy-policy"].includes(pathname)
    && pathname.split("/").filter(Boolean).length === 1;
}
