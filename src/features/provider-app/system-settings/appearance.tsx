import { Link } from "@tanstack/react-router";
import ThemeToggle from "#/components/ThemeToggle";
import { useProviderServiceParam } from "../use-provider-service-param";

export function AppearancePage() {
	const service = useProviderServiceParam();
	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<Link to="/$service/settings" params={{ service }} className="text-sm font-semibold underline underline-offset-4">
					Back to Settings
				</Link>
				<p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">System Settings</p>
				<h1 className="mt-1 text-xl font-semibold">Appearance</h1>
				<p className="mt-1 text-sm text-muted-foreground">Choose how the provider app looks on this device.</p>
				<div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-border p-3">
					<div>
						<p className="text-sm font-semibold">Theme</p>
						<p className="text-xs text-muted-foreground">Switch between light, dark, and system themes.</p>
					</div>
					<ThemeToggle />
				</div>
			</section>
		</main>
	);
}
