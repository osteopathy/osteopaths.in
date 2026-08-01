import type { ProviderAppModule, ProviderAppPreference } from "./types";
import { PROVIDER_APP_MODULES } from "./types";

export { PROVIDER_APP_MODULES } from "./types";
export type { ProviderAppModule, ProviderAppPreference } from "./types";

export const DEFAULT_PROVIDER_APP_TABS: ProviderAppPreference = [
	"clients",
	"availability",
	"offerings",
];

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
