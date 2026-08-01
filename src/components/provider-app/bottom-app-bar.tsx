import {
	Calendar03Icon,
	Clock01Icon,
	CommentIcon,
	IdIcon,
	InboxIcon,
	Notification02Icon,
	QuillWrite01Icon,
	Settings02Icon,
	Tag01Icon,
	UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import type { ProviderAppModule, ProviderAppPreference } from "#/features/provider-app/navigation";

export { PROVIDER_APP_MODULES } from "#/features/provider-app/navigation";

type IconSvgObject = typeof Settings02Icon;

export const PROVIDER_APP_MODULE_META: Record<
	ProviderAppModule,
	{ label: string; to: string; icon: IconSvgObject }
> = {
	clients: { label: "Clients", to: "/app/clients", icon: UserMultiple02Icon },
	offerings: { label: "Offerings", to: "/app/offerings", icon: Tag01Icon },
	testimonials: { label: "Testimonials", to: "/app/testimonials", icon: CommentIcon },
	events: { label: "Events", to: "/app/events", icon: Calendar03Icon },
	articles: { label: "Articles", to: "/app/articles", icon: QuillWrite01Icon },
	availability: { label: "Availability", to: "/app/availability", icon: Clock01Icon },
	inbox: { label: "Inbox", to: "/app/inbox", icon: InboxIcon },
	notifications: { label: "Notifications", to: "/app/notifications", icon: Notification02Icon },
	"public-details": { label: "Public Details", to: "/app/public-details", icon: IdIcon },
};

const tabClass =
	"flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors";
const activeTabClass = "text-foreground";

export function BottomAppBar({
	tabs,
}: {
	userId: string;
	tabs: ProviderAppPreference;
}) {
	return (
		<nav
			aria-label="App navigation"
			className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur pb-[calc(env(safe-area-inset-bottom)+0.5rem)]"
		>
			<div className="mx-auto flex max-w-md items-stretch justify-between px-2 pt-1">
				{tabs.map((moduleId) => {
					const meta = PROVIDER_APP_MODULE_META[moduleId];
					return (
						<Link
							key={moduleId}
							to={meta.to}
							className={tabClass}
							activeProps={{ className: `${tabClass} ${activeTabClass}` }}
						>
							<HugeiconsIcon icon={meta.icon} aria-hidden="true" className="size-5" />
							<span>{meta.label}</span>
						</Link>
					);
				})}
				<Link
					to="/app/settings"
					className={tabClass}
					activeProps={{ className: `${tabClass} ${activeTabClass}` }}
				>
					<HugeiconsIcon icon={Settings02Icon} aria-hidden="true" className="size-5" />
					<span>Profile & Settings</span>
				</Link>
			</div>
		</nav>
	);
}
