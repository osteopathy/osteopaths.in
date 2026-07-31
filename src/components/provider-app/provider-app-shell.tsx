import { Link, Outlet } from "@tanstack/react-router";
import { BottomAppBar } from "#/components/provider-app/bottom-app-bar";
import { readProviderAppTabs } from "#/features/provider-app/navigation";
import { authClient } from "#/lib/auth-client";

export function ProviderAppShell() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return (
			<main className="flex min-h-svh items-center justify-center">
				<div className="h-8 w-8 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
			</main>
		);
	}

	if (!session?.user) {
		return (
			<main className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
				<h1 className="text-xl font-semibold text-foreground">
					Sign in to your workspace
				</h1>
				<p className="m-0 max-w-sm text-sm leading-6 text-muted-foreground">
					The provider app is for signed-in practitioners. Sign in to manage
					your practice.
				</p>
				<Link
					to="/sign-in"
					className="inline-flex min-h-11 items-center rounded-lg bg-foreground px-5 text-sm font-medium text-background"
				>
					Sign in
				</Link>
			</main>
		);
	}

	const tabs = readProviderAppTabs(session.user.id);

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
			<BottomAppBar userId={session.user.id} tabs={tabs} />
		</div>
	);
}
