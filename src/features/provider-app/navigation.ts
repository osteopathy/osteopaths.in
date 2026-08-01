import {
	Calendar03Icon,
	Clock01Icon,
	CommentIcon,
	IdIcon,
	InboxIcon,
	Notification02Icon,
	QuillWrite01Icon,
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

export const PROVIDER_APP_MODULE_META: Record<
	ProviderAppModule,
	{ label: string; to: string; icon: typeof UserMultiple02Icon }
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
