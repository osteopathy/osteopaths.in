import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { authClient } from "#/lib/auth-client";
import { buttonVariants } from "#/components/ui/button";
import { getAdminAccessFn } from "./functions";

export function AdminShell() {
	const { data: session, isPending } = authClient.useSession();
	const checkAdminAccess = useServerFn(getAdminAccessFn);
	const { data: hasAdminAccess, isLoading: isCheckingAccess } = useQuery({
		queryKey: ["admin", "access"],
		queryFn: () => checkAdminAccess(),
		enabled: Boolean(session?.user),
	});
	const { pathname } = useLocation();

	if (isPending || (session?.user && isCheckingAccess)) {
		return <main className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Checking admin access...</main>;
	}

	if (!session?.user || hasAdminAccess !== true) {
		return (
			<main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-12">
				<section className="w-full rounded-2xl border border-border bg-card p-6 shadow-sm">
					<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Admin area</p>
					<h1 className="mt-2 text-2xl font-semibold">Access restricted</h1>
					<p className="mt-2 text-sm text-muted-foreground">This area is available to administrator accounts only.</p>
					<Link to="/" className={buttonVariants({ variant: "outline", className: "mt-5" })}>Return home</Link>
				</section>
			</main>
		);
	}

	return (
		<div className="min-h-svh bg-muted/20">
			<div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
				<aside className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:h-fit">
					<div className="border-b border-border pb-4">
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Workspace</p>
						<h1 className="mt-1 text-lg font-semibold">Admin console</h1>
					</div>
					<nav className="mt-4 space-y-1" aria-label="Admin navigation">
						<Link
							to="/admin/users"
							className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
							activeProps={{ className: "block rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary" }}
						>
							Users
						</Link>
						<Link
							to="/admin/services"
							className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
							activeProps={{ className: "block rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary" }}
						>
							Services
						</Link>
					</nav>
				</aside>
				<div className="min-w-0">
					<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
						<div>
							<p className="text-sm text-muted-foreground">Signed in as {session.user.email}</p>
							<p className="text-xs text-muted-foreground">{pathname === "/admin/users" ? "User directory" : pathname.startsWith("/admin/services") ? "Service directory" : "Operations overview"}</p>
						</div>
						<Link to="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>View public site</Link>
					</div>
					<Outlet />
				</div>
			</div>
		</div>
	);
}
