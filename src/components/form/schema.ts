import type { FieldRecord, FieldType } from './config';
import type { FileMetadata } from '#/hooks/use-file-upload';
import { fieldTypesRecord, getFieldValue } from './config';
import { evaluateCondition } from './conditions';

type StandardIssue = { message: string; path: (string | number)[] };

type UnionToIntersection<U> = (U extends any ? (value: U) => void : never) extends (
	value: infer I
) => void
	? I
	: never;

type FlattenGroups<T extends FieldRecord> = UnionToIntersection<
	{
		[K in keyof T]: T[K] extends { type: string }
		? { [P in K]: T[K] }
		: T[K] extends FieldRecord
		? FlattenGroups<T[K]>
		: {};
	}[keyof T]
>;

type DataTypeToValue = {
	string: string;
	number: number;
	date: Date;
	"date-range": { from?: Date; to?: Date };
	boolean: boolean;
	file: FileMetadata[];
	object: Record<string, unknown>;
	array: unknown[];
	time: string;
	duration: number;
	null: null;
};

type FieldTypeId = keyof typeof fieldTypesRecord;

type UploadThingFieldValue = {
	'uploadthing-image': string;
	'uploadthing-video': string;
	'uploadthing-files': string[];
	'uploadthing-file': string;
};

type ValueFromFieldId<T extends FieldTypeId> = DataTypeToValue[(typeof fieldTypesRecord)[T]['dataType']];

type ValueFromFieldType<T extends FieldTypeId> = T extends keyof UploadThingFieldValue
	? UploadThingFieldValue[T]
	: ValueFromFieldId<T>;

type InferFormOutputNode<T extends FieldType> = T extends { type: 'fieldlist'; field: infer F extends FieldType }
	? Array<InferFormShape<F>>
	: T extends { type: 'fieldset'; fields: infer F extends FieldRecord }
	? InferFormShape<F>
	: T extends { type: 'checkbox-group' }
	? string[]
	: T extends { type: 'select' | 'combobox'; multiple: true }
	? string[]
	: T extends { type: infer K extends FieldTypeId }
? ValueFromFieldType<K>
	: never;

export type InferFormShape<T extends FieldType | FieldRecord> = T extends FieldRecord
	? {
		[K in keyof FlattenGroups<T>]: FlattenGroups<T>[K] extends FieldType
		? InferFormShape<FlattenGroups<T>[K]>
		: never;
	}
	: T extends FieldType
	? InferFormOutputNode<T>
	: never;

function isGroup(field: FieldType): field is FieldRecord {
	return !field || typeof (field as any).type !== 'string';
}

function transformFormData(fields: FieldRecord, rawData: Record<string, any>): Record<string, any> {
	const output: Record<string, any> = {};

	for (const [key, fieldConfig] of Object.entries(fields)) {
		if (isGroup(fieldConfig)) {
			Object.assign(output, transformFormData(fieldConfig, rawData));
			continue;
		}

		const value = rawData?.[key];

		if (fieldConfig.type === 'fieldset') {
			output[key] = transformFormData(fieldConfig.fields, value ?? {});
		} else if (fieldConfig.type === 'fieldlist') {
			const list = Array.isArray(value) ? value : [];
			output[key] = list.map((item) => transformFormData({ item: fieldConfig.field }, { item }).item);
		} else {
			output[key] = getFieldValue(value, fieldConfig.type);
		}
	}

	return output;
}

async function collectFieldIssues(
	field: Exclude<FieldType, FieldRecord>,
	value: any,
	path: (string | number)[]
): Promise<StandardIssue[]> {
	if (field.type === 'fieldset') {
		return collectIssues(field.fields, value ?? {}, path);
	}

	if (field.type === 'fieldlist') {
		const list = Array.isArray(value) ? value : [];
		const issues: StandardIssue[] = [];
		for (let index = 0; index < list.length; index++) {
			if (isGroup(field.field)) {
				issues.push(...(await collectIssues(field.field, list[index] ?? {}, [...path, index])));
				continue;
			}

			issues.push(...(await collectFieldIssues(field.field, list[index], [...path, index])));
		}
		return issues;
	}

	const isEmpty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);

	if (field.required && isEmpty) {
		return [{ message: `${field.label ?? 'This field'} is required`, path }];
	}

	if (!isEmpty && typeof field.validator === 'function') {
		const result = await field.validator(value);
		if (typeof result === 'string') {
			return [{ message: result, path }];
		}
		if (result === false) {
			return [{ message: `${field.label ?? 'This field'} is invalid`, path }];
		}
	}

	return [];
}

async function collectIssues(
	fields: FieldRecord,
	value: Record<string, any>,
	path: (string | number)[] = []
): Promise<StandardIssue[]> {
	const issues: StandardIssue[] = [];

	for (const [key, fieldConfig] of Object.entries(fields)) {
		if (isGroup(fieldConfig)) {
			issues.push(...(await collectIssues(fieldConfig, value, path)));
			continue;
		}

		if (fieldConfig.showIf && !evaluateCondition(fieldConfig.showIf, value)) {
			continue;
		}

		issues.push(...(await collectFieldIssues(fieldConfig, value?.[key], [...path, key])));
	}

	return issues;
}

export function defineForm<const T extends FieldRecord>(fields: T) {
	return {
		fields,
		'~standard': {
			version: 1,
			vendor: 'osteopaths-form',
			async validate(input: unknown) {
				const value = transformFormData(fields, (input ?? {}) as Record<string, any>);
				const issues = await collectIssues(fields, value);
				return issues.length ? { issues } : { value };
			},
			// Phantom, compile-time-only field (never populated at runtime) that lets
			// StandardSchemaV1.InferInput/InferOutput resolve the real shape instead of
			// `unknown` — without this, `data` in the form() handler loses all typing.
			types: undefined as unknown as {
				input: InferFormShape<T>;
				output: InferFormShape<T>;
			}
		}
	} as const;
}

export type FormSchema<T extends FieldRecord> = ReturnType<typeof defineForm<T>>;
