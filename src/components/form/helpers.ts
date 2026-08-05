import type {
	FieldRecord,
	FieldType,
	FieldlistField,
	FieldsetField,
	InferFieldValue,
} from "./config";

type FieldDepth = 0 | 1 | 2 | 3 | 4 | 5 | 6;
type NextFieldDepth<D extends FieldDepth> =
	D extends 6 ? 5 : D extends 5 ? 4 : D extends 4 ? 3 : D extends 3 ? 2 : D extends 2 ? 1 : 0;

type FieldPath<T extends FieldRecord, D extends FieldDepth = 6> = {
	[K in keyof T & string]:
		T[K] extends { type: "fieldset"; fields: infer F extends FieldRecord }
			? D extends 0
				? [K]
				: [K, ...FieldPath<F, NextFieldDepth<D>>]
			: T[K] extends { type: "fieldlist"; field: infer F extends FieldType }
				? F extends { type: "fieldset"; fields: infer Fields extends FieldRecord }
					? D extends 0
						? [K, "field"]
						: [K, "field", ...FieldPath<Fields, NextFieldDepth<D>>]
					: [K, "field"]
				: T[K] extends { type: string }
					? [K]
					: D extends 0
						? [K]
						: T[K] extends FieldRecord
							? [K, ...FieldPath<T[K], NextFieldDepth<D>>]
							: [K];
}[keyof T & string];

type FieldAtPath<T extends FieldRecord, P extends readonly string[], D extends FieldDepth = 6> =
	P extends readonly [infer K extends keyof T & string, ...infer Rest extends string[]]
		? Rest extends []
			? T[K]
			: D extends 0
				? never
				: T[K] extends { type: "fieldset"; fields: infer F extends FieldRecord }
					? FieldAtPath<F, Rest, NextFieldDepth<D>>
					: T[K] extends { type: "fieldlist"; field: infer F extends FieldType }
						? Rest extends readonly ["field", ...infer FieldRest extends string[]]
							? FieldRest extends []
								? F
								: F extends { type: "fieldset"; fields: infer Fields extends FieldRecord }
									? FieldAtPath<Fields, FieldRest, NextFieldDepth<D>>
									: never
							: never
						: T[K] extends { type: string }
							? never
							: T[K] extends FieldRecord
								? FieldAtPath<T[K], Rest, NextFieldDepth<D>>
								: never
		: never;

type FieldPropertyDefinition<F> =
	F extends { type: infer Type }
		? Extract<FieldType, { type: Type }>
		: never;
type FieldPropertyKey<F> = F extends FieldRecord | FieldsetField ? never : keyof FieldPropertyDefinition<F>;
type FieldPropertyValue<F, K extends PropertyKey> =
	K extends keyof FieldPropertyDefinition<F> ? FieldPropertyDefinition<F>[K] : never;

type DefaultValueForField<F, D extends FieldDepth> =
	F extends FieldsetField<infer Fields>
		? FormDefaultValues<Fields, NextFieldDepth<D>>
		: F extends FieldlistField
			? Array<DefaultValueForField<F["field"], NextFieldDepth<D>>>
			: F extends FieldRecord
				? FormDefaultValues<F, NextFieldDepth<D>>
				: F extends FieldType
					? InferFieldValue<F>
					: never;

export type FormDefaultValues<T extends FieldRecord, D extends FieldDepth = 6> = {
	[K in keyof T]?: DefaultValueForField<T[K], D>;
};

function cloneFieldConfig(field: FieldType): FieldType {
	if (field && typeof field === "object" && "type" in field && field.type === "fieldset") {
		return { ...field, fields: cloneFormFields(field.fields) };
	}
	if (field && typeof field === "object" && "type" in field && field.type === "fieldlist") {
		return { ...field, field: cloneFieldConfig(field.field) };
	}
	if (field && typeof field === "object" && !("type" in field)) {
		return cloneFormFields(field as FieldRecord);
	}
	return field;
}

function cloneFormFields(fields: FieldRecord): FieldRecord {
	return Object.fromEntries(
		Object.entries(fields).map(([key, field]) => [key, cloneFieldConfig(field)]),
	) as FieldRecord;
}

export function updateFormFields<
	T extends FieldRecord,
	const P extends FieldPath<T>,
	K extends FieldPropertyKey<FieldAtPath<T, P>>,
>(
	fields: T,
	path: P,
	property: K,
	value: FieldPropertyValue<FieldAtPath<T, P>, K>,
): T {
	const nextFields = cloneFormFields(fields);
	let target: FieldRecord = nextFields;

	for (let index = 0; index < path.length - 1; index++) {
		const segment = path[index] ?? "";
		const nextSegment = path[index + 1];
		const child = target[segment];
		if (child && typeof child === "object" && "type" in child && child.type === "fieldset") {
			target = child.fields;
			continue;
		}
		if (child && typeof child === "object" && "type" in child && child.type === "fieldlist" && nextSegment === "field") {
			target = child as unknown as FieldRecord;
			continue;
		}
		if (!child || typeof child !== "object" || "type" in child) {
			throw new Error(`Cannot update form field path "${path.join(".")}".`);
		}
		target = child as FieldRecord;
	}

	const field = target[path[path.length - 1] ?? ""];
	if (!field || typeof field !== "object" || !("type" in field)) {
		throw new Error(`Cannot update form field path "${path.join(".")}".`);
	}

	target[path[path.length - 1] ?? ""] = { ...field, [property]: value } as FieldType;
	return nextFields as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function applyDefaultValues(fields: FieldRecord, defaultValues: Record<string, unknown>, depth: number): void {
	if (depth < 0) return;

	for (const [key, value] of Object.entries(defaultValues)) {
		if (!Object.prototype.hasOwnProperty.call(fields, key)) continue;

		const field = fields[key];
		if (!field || typeof field !== "object") continue;

		if ("type" in field && field.type === "fieldset" && isRecord(value)) {
			field.defaultValue = value as never;
			applyDefaultValues(field.fields, value, depth - 1);
			continue;
		}

		if ("type" in field && field.type === "fieldlist" && Array.isArray(value)) {
			field.defaultValue = value as never;
			const firstValue = value[0];
			if (firstValue !== undefined) {
				if (field.field && typeof field.field === "object" && "type" in field.field && field.field.type === "fieldset" && isRecord(firstValue)) {
					applyDefaultValues(field.field.fields, firstValue, depth - 1);
				} else if (field.field && typeof field.field === "object" && "type" in field.field) {
					field.field.defaultValue = firstValue as never;
				}
			}
			continue;
		}

		if (!("type" in field) && isRecord(value)) {
			applyDefaultValues(field as FieldRecord, value, depth - 1);
			continue;
		}

		if ("type" in field) {
			field.defaultValue = value as never;
		}
	}
}

export function addDefaultValues<T extends FieldRecord>(
	fields: T,
	defaultValues: FormDefaultValues<T>,
): T {
	const nextFields = cloneFormFields(fields) as T;
	applyDefaultValues(nextFields, defaultValues as Record<string, unknown>, 6);
	return nextFields;
}
