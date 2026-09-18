import { createFileRoute, Link } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	PHASE_ONE_PROVIDER_TAB_META,
	PHASE_ONE_PROVIDER_TABS,
} from "#/features/provider-app/navigation";
import { useProviderServiceParam } from "#/features/provider-app/use-provider-service-param";

export const Route = createFileRoute("/$service/dashboard")({
	component: AppOverview,
});

function AppOverview() {
	const service = useProviderServiceParam();
	return (
		<div className="flex flex-col gap-4">
			<h1 className="text-xl font-semibold text-foreground">Your workspace</h1>
			<div className="grid grid-cols-2 gap-3">
				{PHASE_ONE_PROVIDER_TABS.map((tabId) => {
					const meta = PHASE_ONE_PROVIDER_TAB_META[tabId];
					return (
						<Link
							key={tabId}
							to={meta.to}
							params={{ service }}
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
			</div>
		</div>
	);
}
