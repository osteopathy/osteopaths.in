import type { FieldRecord, FieldType, InferFieldValue } from "./config";

function isFieldGroup(field: FieldType): field is FieldRecord {
  return (
    typeof field?.type !== "string" ||
    field?.type === undefined ||
    field?.type === null
  );
}

export function cloneDefaultValue<T>(value: T): T {
  if (value instanceof Date) {
    return new Date(value.getTime()) as T;
  }

  if (typeof File !== "undefined" && value instanceof File) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => cloneDefaultValue(item)) as T;
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        cloneDefaultValue(item),
      ]),
    ) as T;
  }

  return value;
}

function isMergeableObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (Array.isArray(value) || value instanceof Date) {
    return false;
  }

  if (typeof File !== "undefined" && value instanceof File) {
    return false;
  }

  return true;
}

function mergeDefaultValues(baseValue: unknown, overrideValue: unknown): unknown {
  if (!isMergeableObject(baseValue)) {
    return overrideValue === undefined
      ? cloneDefaultValue(baseValue)
      : cloneDefaultValue(overrideValue);
  }

  if (!isMergeableObject(overrideValue)) {
    return overrideValue === undefined
      ? cloneDefaultValue(baseValue)
      : cloneDefaultValue(overrideValue);
  }

  const merged: Record<string, unknown> = {
    ...cloneDefaultValue(baseValue),
  };

  Object.entries(overrideValue).forEach(([key, value]) => {
    const existingValue = merged[key];
    if (value === undefined) {
      return;
    }

    merged[key] = mergeDefaultValues(existingValue, value);
  });

  return merged;
}

function hasDerivedDefaultValue(value: unknown) {
  if (value === undefined) {
    return false;
  }

  if (value instanceof Date) {
    return true;
  }

  if (typeof File !== "undefined" && value instanceof File) {
    return true;
  }

  if (Array.isArray(value)) {
    return true;
  }

  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>).length > 0;
  }

  return true;
}

export function deriveFieldDefaultValue<T extends FieldType>(field: T): InferFieldValue<T> | undefined {
  if (isFieldGroup(field)) {
    const groupedDefaults = deriveFieldRecordDefaultValues(field);
    return hasDerivedDefaultValue(groupedDefaults)
      ? groupedDefaults as InferFieldValue<T>
      : undefined;
  }

  if ('defaultValue' in field && typeof field.defaultValue === "function") {
    // If a field has a function as a default value, it implies it's a lazily resolvable one
    // so we skip the sync initialization.
    const isMultiple = ('multiple' in field && field.multiple) || field.type === 'checkbox-group';
    return isMultiple ? [] as unknown as InferFieldValue<T> : undefined;
  }

  if (field.type === "fieldset") {
    const nestedDefaults = deriveFieldRecordDefaultValues(field.fields);

    if (field.defaultValue !== undefined) {
      return mergeDefaultValues(
        nestedDefaults,
        field.defaultValue,
      ) as InferFieldValue<T>;
    }

    return hasDerivedDefaultValue(nestedDefaults)
      ? nestedDefaults as InferFieldValue<T>
      : undefined;
  }

  if (field.type === "fieldlist") {
    return cloneDefaultValue((field.defaultValue ?? []) as InferFieldValue<T>);
  }

  if (field.type === "checkbox-group") {
    return cloneDefaultValue((field.defaultValue ?? []) as InferFieldValue<T>);
  }

  if ((field.type === "select" || field.type === "combobox") && field.multiple) {
    return cloneDefaultValue((field.defaultValue ?? []) as InferFieldValue<T>);
  }

  if (field.defaultValue === undefined) {
    return undefined;
  }

  return cloneDefaultValue(field.defaultValue) as InferFieldValue<T>;
}

export function deriveFieldRecordDefaultValues<T extends FieldRecord>(fields: T): Partial<InferFieldValue<T>> {
  const defaultValues: Record<string, unknown> = {};

  Object.entries(fields).forEach(([id, field]) => {
    if (isFieldGroup(field)) {
      Object.assign(defaultValues, deriveFieldRecordDefaultValues(field));
      return;
    }

    const defaultValue = deriveFieldDefaultValue(field);
    if (hasDerivedDefaultValue(defaultValue)) {
      defaultValues[id] = defaultValue;
    }
  });

  return defaultValues as Partial<InferFieldValue<T>>;
}
