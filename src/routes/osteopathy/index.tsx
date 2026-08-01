import { createFileRoute, Link } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { PROVIDER_APP_MODULE_META } from "#/features/provider-app/navigation";
import { DEFAULT_PROVIDER_APP_TABS } from "#/features/provider-app/navigation";

export const Route = createFileRoute("/osteopathy/")({
	component: AppOverview,
});

function AppOverview() {
	return (
		<div className="flex flex-col gap-4">
			<h1 className="text-xl font-semibold text-foreground">Your workspace</h1>
			<div className="grid grid-cols-2 gap-3">
				{DEFAULT_PROVIDER_APP_TABS.map((moduleId) => {
					const meta = PROVIDER_APP_MODULE_META[moduleId];
					return (
						<Link
							key={moduleId}
							to={meta.to}
							className="flex min-h-24 flex-col justify-between rounded-2xl border border-border p-4"
						>
							<HugeiconsIcon
								icon={meta.icon}
								aria-hidden="true"
								className="size-6 text-muted-foreground"
							/>
							<span className="text-sm font-medium text-foreground">
								{meta.label}
							</span>
						</Link>
					);
				})}
				<Link
					to="/osteopathy/settings"
					className="flex min-h-24 flex-col justify-between rounded-2xl border border-border p-4"
				>
					<span className="text-sm font-medium text-foreground">
						Profile & Settings
					</span>
				</Link>
			</div>
		</div>
	);
}
