import { SEEDED_PRACTICE_SETTINGS } from "#/db/schema/service";
import type { DefaultOffering, PracticeSettingOption } from "#/db/schema";

export { SEEDED_PRACTICE_SETTINGS };

/** What a new provider's first Offering is when the Service's admin has not set a default. */
export function resolveDefaultOffering(service: { name: string; defaultOffering: DefaultOffering | null }) {
	return {
		name: service.defaultOffering?.name || `${service.name.trim()} Consultation`,
		durationMinutes: service.defaultOffering?.durationMinutes ?? 60,
		price: service.defaultOffering?.price ?? 0,
	};
}

/** Returns the first problem with an admin-entered default offering, or null when it is valid. */
export function validateDefaultOffering(value: unknown): string | null {
	if (value === null) return null;
	if (!value || typeof value !== "object") return "The default offering must be a name, duration and price.";
	const { name, durationMinutes, price } = value as Partial<DefaultOffering>;
	if (typeof name !== "string" || name.trim().length < 2) return "The default offering needs a name.";
	if (!Number.isInteger(durationMinutes) || (durationMinutes as number) < 5 || (durationMinutes as number) > 480) {
		return "Duration must be a whole number of minutes between 5 and 480.";
	}
	if (typeof price !== "number" || !Number.isFinite(price) || price < 0) return "Price must be zero or more.";
	return null;
}

/** Returns the first problem with an admin-entered practice setting list, or null when it is valid. */
export function validatePracticeSettings(value: unknown): string | null {
	if (!Array.isArray(value) || value.length === 0) return "Add at least one practice setting.";
	const seen = new Set<string>();
	for (const item of value) {
		const option = item as Partial<PracticeSettingOption> | null;
		if (!option || typeof option.label !== "string" || option.label.trim().length === 0) return "Every practice setting needs a label.";
		if (typeof option.value !== "string" || !/^[a-z0-9_]+$/.test(option.value)) return "Practice setting keys use lowercase letters, numbers and underscores.";
		if (seen.has(option.value)) return `"${option.value}" appears twice.`;
		seen.add(option.value);
	}
	return null;
}

/** Turns a label into a stable key, for settings an admin adds by typing a label. */
export function practiceSettingKey(label: string) {
	return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}
