import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { BottomAppBar } from "#/components/provider-app/bottom-app-bar";
import { authClient } from "#/lib/auth-client";

export function ProviderAppShell() {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const { data: session, isPending } = authClient.useSession();
	const isPublicEntry = pathname === "/osteopathy/about" || pathname === "/osteopathy/onboarding" || pathname === "/osteopathy/onboarding-status";

	useEffect(() => {
		if (!isPublicEntry && !isPending && !session?.user) {
			void navigate({ to: "/" });
		}
	}, [isPending, isPublicEntry, navigate, session?.user]);

	if (isPublicEntry) {
		return <Outlet />;
	}

	if (isPending) {
		return (
			<main className="flex min-h-svh items-center justify-center">
				<div className="h-8 w-8 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
			</main>
		);
	}

	if (!session?.user) {
		return null;
	}

	return (
		<div className="min-h-svh bg-background">
			<header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
				<div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
					<span className="text-sm font-semibold text-foreground">
						{session.user.name || "Your practice"}
					</span>
				</div>
			</header>
			<main className="mx-auto max-w-md px-4 pt-4 pb-28">
				<Outlet />
			</main>
			<BottomAppBar />
		</div>
	);
}
