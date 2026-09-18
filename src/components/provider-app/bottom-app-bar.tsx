
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { useProviderProfileSummary } from "#/features/provider-app/profile-settings/use-profile-summary";
import {
	PHASE_ONE_PROVIDER_TAB_META,
	PHASE_ONE_PROVIDER_TABS,
} from "#/features/provider-app/navigation";
import { useProviderServiceParam } from "#/features/provider-app/use-provider-service-param";

const tabClass =
	"flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors";
const activeTabClass = "text-foreground";

export function BottomAppBar() {
	const service = useProviderServiceParam();
	const { data: profile } = useProviderProfileSummary(true);
	const paymentOptedIn = profile?.isPaymentCollectionEnabled === true
		&& profile.bookingPaymentMode === "platform_collect"
		&& profile.paymentSettings?.activeProvider === "razorpay"
		&& profile.paymentSettings?.providerConnected === true;
	const tabs = PHASE_ONE_PROVIDER_TABS.filter((tabId) => tabId !== "payments" || paymentOptedIn);

	return (
		<nav
			aria-label="App navigation"
			className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur pb-[calc(env(safe-area-inset-bottom)+0.5rem)]"
		>
			<div className="mx-auto flex max-w-md items-stretch justify-between px-2 pt-1">
				{tabs.map((tabId) => {
					const meta = PHASE_ONE_PROVIDER_TAB_META[tabId];
					return (
						<Link
							key={tabId}
							to={meta.to}
							params={{ service }}
							className={tabClass}
							activeProps={{ className: `${tabClass} ${activeTabClass}` }}
						>
							<HugeiconsIcon icon={meta.icon} aria-hidden="true" className="size-5" />
							<span>{meta.label}</span>
						</Link>
					);
				})}
			</div>
		</nav>
	);
}
