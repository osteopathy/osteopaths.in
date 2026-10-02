import {
	Calendar03Icon,
	ChattingIcon,
	CreditCardIcon,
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
import type { ProviderAppModule } from "./types";
import { PROVIDER_APP_MODULES } from "./types";

export { PROVIDER_APP_MODULES } from "./types";
export type { ProviderAppModule } from "./types";

export const PHASE_ONE_PROVIDER_TABS = [
	"appointments",
	"clients",
	"inbox",
	"payments",
	"settings",
] as const;

export type PhaseOneProviderTab = (typeof PHASE_ONE_PROVIDER_TABS)[number];

export const PHASE_ONE_PROVIDER_TAB_META: Record<
	PhaseOneProviderTab,
	{ label: string; to: string; icon: typeof UserMultiple02Icon }
> = {
	appointments: { label: "Appointments", to: "/$service/appointments", icon: Calendar03Icon },
	clients: { label: "Clients", to: "/$service/clients", icon: UserMultiple02Icon },
	inbox: { label: "Inbox", to: "/$service/inbox", icon: InboxIcon },
	payments: { label: "Payments", to: "/$service/payments", icon: CreditCardIcon },
	settings: { label: "Settings", to: "/$service/settings", icon: Settings02Icon },
};

export const PROVIDER_APP_MODULE_META: Record<
	ProviderAppModule,
	{ label: string; to: string; icon: typeof UserMultiple02Icon }
> = {
	clients: { label: "Clients", to: "/$service/clients", icon: UserMultiple02Icon },
	offerings: { label: "Offerings", to: "/$service/offerings", icon: Tag01Icon },
	testimonials: { label: "Testimonials", to: "/$service/testimonials", icon: CommentIcon },
	events: { label: "Events", to: "/$service/events", icon: Calendar03Icon },
	articles: { label: "Articles", to: "/$service/articles", icon: QuillWrite01Icon },
	availability: { label: "Availability", to: "/$service/availability", icon: Clock01Icon },
	inbox: { label: "Inbox", to: "/$service/inbox", icon: InboxIcon },
	community: { label: "Community", to: "/$service/community", icon: ChattingIcon },
	notifications: { label: "Activity log", to: "/$service/notifications", icon: Notification02Icon },
	analytics: { label: "Analytics", to: "/$service/analytics", icon: Notification02Icon },
	"public-details": { label: "Public Details", to: "/$service/public-details", icon: IdIcon },
};

export const PROVIDER_APP_MODULE_CATALOGUE = PROVIDER_APP_MODULES.map((id) => ({
	id,
	...PROVIDER_APP_MODULE_META[id],
}));
