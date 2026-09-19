import type { FieldRecord, FieldType } from "#/components/form/config";
import { evaluateCondition } from "#/components/form/conditions";
import type { OnboardingFieldOverrides } from "#/db/schema/service";
import { onboardingFields, onboardingSchema } from "./onboarding.form";
import type { OnboardingFieldsPayload } from "./onboarding.form";

// Deliberately narrow: a Service can hide a whitelisted field and pin a default
// value for it — it cannot add, reorder or restyle fields.
export type { OnboardingFieldOverrides };
type OnboardingFieldOverride = OnboardingFieldOverrides[string];

/**
 * Flat field keys a Service may hide. Only top-level leaves qualify (nothing
 * nested inside address, availability, offerings…) so hiding never breaks a
 * multi-part field, and identity/contact/location fields stay always-visible.
 */
export const HIDEABLE_ONBOARDING_FIELDS = [
	"careerStatus",
	"studentStage",
	"professionalRole",
	"practiceContext",
	"practiceModel",
	"primarySpecialization",
	"patientGroups",
	"placeName",
	"whatsappNumber",
	"yearsOfExperience",
	"patientsTreated",
	"bookingLink",
	"googleMapLink",
	"testimonials",
	"videoTestimonials",
	"credentials",
	"socialLinks",
] as const;

export type HideableOnboardingField = (typeof HIDEABLE_ONBOARDING_FIELDS)[number];

/** How the admin UI collects a default: one item, several items, free text, or nothing (lists hide to empty). */
export type HideableFieldKind = "single" | "multiple" | "text" | "list";

export type HideableFieldDescriptor = {
	key: HideableOnboardingField;
	label: string;
	kind: HideableFieldKind;
	items: Array<{ value: string; label: string }>;
	required: boolean;
	/** The form's own default, used when the Service hides the field without pinning one. */
	builtInDefault?: string | string[];
};

type LeafField = Exclude<FieldType, FieldRecord>;

function isFieldGroup(value: unknown): value is FieldRecord {
	return Boolean(value && typeof value === "object" && !Array.isArray(value) && !("type" in value));
}

/** Top-level leaves by key, looking through layout-only groups but not into fieldsets/fieldlists. */
function collectLeaves(fields: FieldRecord, into = new Map<string, LeafField>()) {
	for (const [key, field] of Object.entries(fields)) {
		if (isFieldGroup(field)) collectLeaves(field, into);
		else into.set(key, field as LeafField);
	}
	return into;
}

const leavesByKey = collectLeaves(onboardingFields);

function isHideable(key: string): key is HideableOnboardingField {
	return (HIDEABLE_ONBOARDING_FIELDS as readonly string[]).includes(key);
}

function kindOf(field: LeafField): HideableFieldKind {
	if (field.type === "fieldlist") return "list";
	if (field.type === "checkbox-group") return "multiple";
	if (field.type === "native-select" || field.type === "radio-group") return "single";
	return "text";
}

function staticItems(field: LeafField): Array<{ value: string; label: string }> {
	const items = (field as { items?: unknown }).items;
	return Array.isArray(items) ? items.map(({ value, label }) => ({ value, label })) : [];
}

function builtInDefaultOf(field: LeafField): string | string[] | undefined {
	const value = (field as { defaultValue?: unknown }).defaultValue;
	return typeof value === "string" || Array.isArray(value) ? (value as string | string[]) : undefined;
}

export function listHideableFields(): HideableFieldDescriptor[] {
	return HIDEABLE_ONBOARDING_FIELDS.map((key) => {
		const field = leavesByKey.get(key)!;
		return {
			key,
			label: String((field as { label?: string }).label ?? key),
			kind: kindOf(field),
			items: staticItems(field),
			required: Boolean((field as { required?: unknown }).required),
			builtInDefault: builtInDefaultOf(field),
		};
	});
}

function isEmptyValue(value: unknown) {
	return value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
}

/** The value a hidden field submits: the pinned default, else the form's own default, else nothing (lists → empty). */
function resolveDefault(key: HideableOnboardingField, override: OnboardingFieldOverride) {
	const field = leavesByKey.get(key)!;
	const kind = kindOf(field);
	if (kind === "list") return [];
	const pinned = override.defaultValue;
	if (!isEmptyValue(pinned)) return pinned;
	return builtInDefaultOf(field);
}

/**
 * Reads overrides from storage/wire, keeping only whitelisted keys so a stale
 * or hand-edited row can never hide a field that isn't meant to be hideable.
 */
export function normalizeOverrides(raw: unknown): OnboardingFieldOverrides {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
	const result: OnboardingFieldOverrides = {};
	for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
		if (!isHideable(key)) continue;
		const defaultValue = (value as OnboardingFieldOverride | null)?.defaultValue;
		result[key] = isEmptyValue(defaultValue) ? {} : { defaultValue };
	}
	return result;
}

/** Strict check for admin writes. Returns the first problem, or null when the overrides are valid. */
export function validateOverrides(raw: unknown): string | null {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return "Onboarding field settings must be an object.";

	for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
		if (!isHideable(key)) return `"${key}" cannot be hidden from onboarding.`;

		const field = leavesByKey.get(key)!;
		const label = String((field as { label?: string }).label ?? key);
		const kind = kindOf(field);
		const defaultValue = (value as OnboardingFieldOverride | null)?.defaultValue;
		const allowed = staticItems(field).map((item) => item.value);

		if (kind === "list" && !isEmptyValue(defaultValue)) return `${label} is hidden as an empty list and cannot have a default.`;
		if (kind === "single" && !isEmptyValue(defaultValue) && !(typeof defaultValue === "string" && allowed.includes(defaultValue))) {
			return `The default for ${label} must be one of its options.`;
		}
		if (kind === "multiple" && !isEmptyValue(defaultValue) && !(Array.isArray(defaultValue) && defaultValue.every((item) => allowed.includes(item)))) {
			return `The defaults for ${label} must be among its options.`;
		}
		if (kind === "text" && !isEmptyValue(defaultValue) && (typeof defaultValue !== "string" || defaultValue.length > 500)) {
			return `The default for ${label} must be text of at most 500 characters.`;
		}

		const required = Boolean((field as { required?: unknown }).required);
		if (required && isEmptyValue(resolveDefault(key, { defaultValue: defaultValue as OnboardingFieldOverride["defaultValue"] }))) {
			return `${label} is required, so it needs a default value to be hidden.`;
		}
	}

	return null;
}

/** Values the server force-fills for hidden fields (fields with nothing to submit are omitted). */
export function resolveHiddenValues(overrides: OnboardingFieldOverrides): Record<string, unknown> {
	const values: Record<string, unknown> = {};
	for (const [key, override] of Object.entries(overrides)) {
		if (!isHideable(key)) continue;
		const value = resolveDefault(key, override);
		if (value !== undefined) values[key] = value;
	}
	return values;
}

/**
 * Client-side: swaps each hidden leaf for a `hidden` input carrying its default.
 * The value stays in form state, so `showIf` rules on other fields that depend
 * on it (e.g. studentStage ← careerStatus) keep evaluating correctly.
 */
export function applyOverridesToFields<T extends FieldRecord>(fields: T, overrides: OnboardingFieldOverrides): T {
	const hidden = resolveHiddenValues(overrides);
	const walk = (record: FieldRecord): FieldRecord =>
		Object.fromEntries(
			Object.entries(record).map(([key, field]) => {
				if (isFieldGroup(field)) return [key, walk(field)];
				if (key in overrides && isHideable(key)) return [key, { type: "hidden", defaultValue: hidden[key] } as unknown as FieldType];
				return [key, field];
			}),
		) as FieldRecord;
	return walk(fields) as T;
}

/**
 * Server-side: hidden fields always take the Service's default, whatever the
 * client sent. A default is dropped again if the field's own `showIf` is false
 * (e.g. a hidden studentStage for someone who isn't a student).
 */
export function applyHiddenDefaults(data: Record<string, unknown>, overrides: OnboardingFieldOverrides): Record<string, unknown> {
	const merged: Record<string, unknown> = { ...data };
	const hidden = resolveHiddenValues(overrides);

	for (const key of Object.keys(overrides)) {
		if (!isHideable(key)) continue;
		delete merged[key];
		if (key in hidden) merged[key] = hidden[key];
	}

	for (const key of Object.keys(hidden)) {
		const showIf = (leavesByKey.get(key) as { showIf?: Parameters<typeof evaluateCondition>[0] } | undefined)?.showIf;
		if (showIf && !evaluateCondition(showIf, merged)) delete merged[key];
	}

	return merged;
}

function leafKeysUnder(field: FieldType): string[] {
	return isFieldGroup(field) ? [...collectLeaves(field).keys()] : [];
}

function isPathHidden(path: string, fields: FieldRecord, overrides: OnboardingFieldOverrides) {
	const field = fields[path] as FieldType | undefined;
	if (!field) return false;
	if (isFieldGroup(field)) {
		const keys = leafKeysUnder(field);
		return keys.length > 0 && keys.every((key) => key in overrides && isHideable(key));
	}
	return path in overrides && isHideable(path);
}

/** Drops fully-hidden paths from each step, and any step left with nothing to show. */
export function filterVisibleSteps<S extends { paths: readonly string[] }>(
	steps: readonly S[],
	fields: FieldRecord,
	overrides: OnboardingFieldOverrides,
): Array<Omit<S, "paths"> & { paths: string[] }> {
	return steps
		.map((step) => ({ ...step, paths: step.paths.filter((path) => !isPathHidden(path, fields, overrides)) }))
		.filter((step) => step.paths.length > 0);
}

/**
 * Server-side entry point for a submission: forces hidden fields to the
 * Service's defaults, then validates against the full onboarding schema.
 * Failures throw the JSON issue list that `useFormServerMutation` maps back
 * onto form fields.
 */
export async function parseOnboardingPayload(raw: unknown, overrides: OnboardingFieldOverrides): Promise<OnboardingFieldsPayload> {
	const data = applyHiddenDefaults((raw ?? {}) as Record<string, unknown>, overrides);
	const result = await onboardingSchema["~standard"].validate(data);
	if (result.issues) throw new Error(JSON.stringify(result.issues));
	return result.value as OnboardingFieldsPayload;
}
