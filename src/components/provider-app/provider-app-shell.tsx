import { Outlet, useLoaderData, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { BottomAppBar } from "#/components/provider-app/bottom-app-bar";
import { ServiceSwitcher } from "#/components/provider-app/service-switcher";
import { authClient } from "#/lib/auth-client";
import { instrumentVisibleLoading } from "#/lib/performance-instrumentation";
import { isPublicProviderEntryPath, shouldRequireProviderSession } from "#/lib/provider-access";

export function ProviderAppShell() {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const { data: session, isPending } = authClient.useSession();
	const serviceSlugs = useLoaderData({ from: "__root__" });
	const serviceSlugSet = useMemo(() => new Set(serviceSlugs), [serviceSlugs]);
	const isPublicEntry = isPublicProviderEntryPath(pathname, serviceSlugSet);
	const requiresProviderSession = shouldRequireProviderSession(pathname, serviceSlugSet);
	const pathSegments = pathname.split("/").filter(Boolean);
	const activeService = pathSegments[0] ?? "";
	const isArticleDetail = pathSegments[1] === "articles" && pathSegments.length > 2;
	useEffect(() => {
		instrumentVisibleLoading("provider-app-shell", isPending, { pathname });
	}, [isPending, pathname]);

	useEffect(() => {
		if (requiresProviderSession && !isPending && !session?.user) {
			void navigate({ to: "/" });
		}
	}, [isPending, navigate, requiresProviderSession, session?.user]);

	if (isPublicEntry) {
		return <Outlet />;
	}

	if (isPending) {
		return (
			<main className="flex min-h-svh items-center justify-center" aria-live="polite" aria-busy="true">
				<div className="h-8 w-8 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
				<span className="sr-only">Loading provider app...</span>
			</main>
		);
	}

	if (!session?.user) {
		return (
			<main className="flex min-h-svh items-center justify-center p-4" role="alert">
				<p className="text-sm text-muted-foreground">Your session is no longer available. Returning to sign in...</p>
			</main>
		);
	}

	return (
		<div className="min-h-svh bg-background">
			<main className={`mx-auto max-w-md px-4 pt-4 ${isArticleDetail ? "pb-4" : "pb-28"}`}>
				{isArticleDetail ? null : (
					<div className="mb-4">
						<ServiceSwitcher service={activeService} userId={session.user.id} />
					</div>
				)}
				<Outlet />
			</main>
			{isArticleDetail ? null : <BottomAppBar />}
		</div>
	);
}
