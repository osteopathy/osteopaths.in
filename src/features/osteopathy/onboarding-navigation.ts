import type { FieldRecord } from "#/components/form/config";

type OnboardingStep = {
	paths: readonly string[];
};

function isFieldGroup(value: unknown): value is FieldRecord {
	return Boolean(value && typeof value === "object" && !Array.isArray(value) && !("type" in value));
}

function collectRenderedFieldNames(fields: FieldRecord): Set<string> {
	const names = new Set<string>();

	for (const [name, field] of Object.entries(fields)) {
		if (isFieldGroup(field)) {
			for (const nestedName of collectRenderedFieldNames(field)) names.add(nestedName);
		} else {
			names.add(name);
		}
	}

	return names;
}

export function getOnboardingStepIndex(
	errorPath: string,
	steps: readonly OnboardingStep[],
	fields: FieldRecord,
): number {
	const normalizedPath = errorPath.replace(/\[(\d+)\]/g, ".$1");
	const rootPath = normalizedPath.split(".")[0];
	return steps.findIndex((step) =>
		step.paths.some((path) =>
			path === rootPath ||
			(path in fields && isFieldGroup(fields[path]) && collectRenderedFieldNames(fields[path]).has(rootPath)),
		),
	);
}
