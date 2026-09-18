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
import type { ProviderAppModule, ProviderAppPreference } from "./types";
import { PROVIDER_APP_MODULES } from "./types";

export { PROVIDER_APP_MODULES } from "./types";
export type { ProviderAppModule, ProviderAppPreference } from "./types";

export const DEFAULT_PROVIDER_APP_TABS: ProviderAppPreference = [
	"clients",
	"availability",
	"offerings",
];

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
	notifications: { label: "Notifications", to: "/$service/notifications", icon: Notification02Icon },
	analytics: { label: "Analytics", to: "/$service/analytics", icon: Notification02Icon },
	"public-details": { label: "Public Details", to: "/$service/public-details", icon: IdIcon },
};

export const PROVIDER_APP_MODULE_CATALOGUE = PROVIDER_APP_MODULES.map((id) => ({
	id,
	...PROVIDER_APP_MODULE_META[id],
}));

export function normalizeProviderAppTabs(value: unknown): ProviderAppPreference {
	if (!Array.isArray(value) || value.length !== 3) {
		return DEFAULT_PROVIDER_APP_TABS;
	}
	if (
		!value.every(
			(item): item is ProviderAppModule =>
				typeof item === "string" &&
				PROVIDER_APP_MODULES.includes(item as ProviderAppModule),
		)
	) {
		return DEFAULT_PROVIDER_APP_TABS;
	}
	if (new Set(value).size !== 3) {
		return DEFAULT_PROVIDER_APP_TABS;
	}
	return [value[0], value[1], value[2]];
}

export function providerAppStorageKey(userId: string) {
	return `lead-teacher:provider-app-tabs:${userId}`;
}

export function getProviderAppTabChoices(
	selectedModules: ProviderAppModule[] = [],
	currentModule?: ProviderAppModule,
): ProviderAppModule[] {
	if (selectedModules.length === 0) {
		return [...DEFAULT_PROVIDER_APP_TABS];
	}

	const blocked = new Set(selectedModules);
	if (currentModule) {
		blocked.delete(currentModule);
	}

	return PROVIDER_APP_MODULES.filter((module) => !blocked.has(module));
}

export function readProviderAppTabs(userId: string): ProviderAppPreference {
	if (typeof window === "undefined") return DEFAULT_PROVIDER_APP_TABS;
	try {
		const raw = window.localStorage.getItem(providerAppStorageKey(userId));
		if (raw === null) return DEFAULT_PROVIDER_APP_TABS;
		return normalizeProviderAppTabs(JSON.parse(raw));
	} catch {
		return DEFAULT_PROVIDER_APP_TABS;
	}
}

export function writeProviderAppTabs(
	userId: string,
	tabs: ProviderAppPreference,
): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(
			providerAppStorageKey(userId),
			JSON.stringify(normalizeProviderAppTabs(tabs)),
		);
	} catch {
		// storage unavailable (private mode, quota) — preferences stay in-memory
	}
}
