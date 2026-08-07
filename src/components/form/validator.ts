export type FormErrors = Record<string, string | string[]>;

function normalizeFieldPath(path: string) {
	return path.replace(/\[(\d+)\]/g, ".$1");
}

export function getErrorsForPath(errors: FormErrors | undefined, path: string) {
	if (!errors) {
		return [] as string[];
	}

	const directErrors = errors[path];
	if (directErrors) {
		return Array.isArray(directErrors) ? directErrors : [directErrors];
	}

	const normalizedPath = normalizeFieldPath(path);
	for (const [errorPath, errorValue] of Object.entries(errors)) {
		if (normalizeFieldPath(errorPath) === normalizedPath) {
			return Array.isArray(errorValue) ? errorValue : [errorValue];
		}
	}

	return [] as string[];
}

export type ValidationTrigger = "submit" | "blur" | "change";

export type FieldValidationResult =
  | boolean
  | string
  | string[]
  | undefined
  | null;

export type FieldValidator = (
  value: unknown,
) => FieldValidationResult | Promise<FieldValidationResult>;

export type FieldPattern =
  | RegExp
  | {
      value: RegExp;
      message?: string;
    };

export type FieldLengthConstraint =
  | number
  | {
      value: number;
      message?: string;
    };

type FieldValidatorHandler = ({ value }: { value: unknown }) =>
  | string[]
  | undefined
  | Promise<string[] | undefined>;

type FieldValidators = Partial<
  Record<
    | "onSubmit"
    | "onBlur"
    | "onChange"
    // | "onDynamic"
    | "onSubmitAsync"
    | "onBlurAsync"
    | "onChangeAsync",
    // | "onDynamicAsync",
    FieldValidatorHandler
  >
>;

export function resolveRequired(isRequired?: string | boolean | undefined | null, options?: { label?: string; isArray?: boolean }): string | undefined {
	if (isRequired === undefined || isRequired === null || isRequired === "" || isRequired === false) {
		return undefined;
	}
	if (isRequired === true) {
		if (options?.isArray) {
			return "At least one item is required";
		}
		return options?.label ? `This ${options.label} is required` : "This field is required";
	};
	return isRequired
}

function hasValidation(definition: ValidationDefinition) {
  return Boolean(
    definition.required ||
    definition.pattern ||
    definition.minLength !== undefined ||
    definition.maxLength !== undefined ||
    definition.validator,
  );
}

function isValueEmpty(value: unknown) {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim() === "";
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime());
  }

  if (typeof FileList !== "undefined" && value instanceof FileList) {
    return value.length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

function normalizeValidationErrors(
  result: FieldValidationResult,
  fallbackMessage = "This field is invalid",
) {
  if (result === undefined || result === null || result === true) {
    return undefined;
  }

  if (result === false) {
    return [fallbackMessage];
  }

  if (Array.isArray(result)) {
    const errors = result.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );

    return errors.length > 0 ? errors : undefined;
  }

  if (typeof result === "string" && result.trim().length > 0) {
    return [result];
  }

  return undefined;
}

function resolvePatternError(
  value: unknown,
  pattern?: FieldPattern,
  label?: string,
) {
  if (!pattern || isValueEmpty(value)) {
    return undefined;
  }

  const config = pattern instanceof RegExp ? { value: pattern } : pattern;
  config.value.lastIndex = 0;

  if (config.value.test(String(value))) {
    return undefined;
  }

  return [config.message ?? (label ? `This ${label} is invalid` : "This field is invalid")];
}

function getValueLength(value: unknown) {
  if (typeof value === "string" || Array.isArray(value)) {
    return value.length;
  }

  if (typeof FileList !== "undefined" && value instanceof FileList) {
    return value.length;
  }

  return undefined;
}

function resolveMinLengthError(
  value: unknown,
  minLength?: FieldLengthConstraint,
  label?: string,
  isArray?: boolean,
) {
  if (minLength === undefined) {
    return undefined;
  }

  const length = getValueLength(value);
  if (length === undefined) {
    return undefined;
  }

  const config = typeof minLength === "number" ? { value: minLength } : minLength;
  if (length >= config.value) {
    return undefined;
  }

  if (config.message) {
    return [config.message];
  }

  if (isArray) {
    return [`Add at least ${config.value} item${config.value === 1 ? "" : "s"}.`];
  }

  return [label
    ? `${label} must be at least ${config.value} characters.`
    : `This field must be at least ${config.value} characters.`];
}

function resolveMaxLengthError(
  value: unknown,
  maxLength?: FieldLengthConstraint,
  label?: string,
  isArray?: boolean,
) {
  if (maxLength === undefined) {
    return undefined;
  }

  const length = getValueLength(value);
  if (length === undefined) {
    return undefined;
  }

  const config = typeof maxLength === "number" ? { value: maxLength } : maxLength;
  if (length <= config.value) {
    return undefined;
  }

  if (config.message) {
    return [config.message];
  }

  if (isArray) {
    return [`Use no more than ${config.value} item${config.value === 1 ? "" : "s"}.`];
  }

  return [label
    ? `${label} must be at most ${config.value} characters.`
    : `This field must be at most ${config.value} characters.`];
}

type ValidationDefinition = {
  label?: string;
  required?: boolean | string;
  validator?: FieldValidator;
  pattern?: FieldPattern;
  minLength?: FieldLengthConstraint;
  maxLength?: FieldLengthConstraint;
  validateOn?: ValidationTrigger | ValidationTrigger[];
  isArray?: boolean;
  skipRequired?: boolean;
};

function runSyncValidation(value: unknown, definition: ValidationDefinition) {
  const emptyValue = isValueEmpty(value);
  const requiredError = definition.skipRequired
    ? undefined
    : resolveRequired(definition.required, {
        label: definition.label,
        isArray: definition.isArray,
      });

  if (requiredError && emptyValue) {
    return [requiredError];
  }

  if (emptyValue) {
    // For arrays, min/max length constraints should still apply to empty values.
    if (!definition.isArray || (definition.minLength === undefined && definition.maxLength === undefined)) {
      return undefined;
    }
  }

  const errors = [
    ...(resolvePatternError(value, definition.pattern, definition.label) ?? []),
    ...(resolveMinLengthError(value, definition.minLength, definition.label, definition.isArray) ?? []),
    ...(resolveMaxLengthError(value, definition.maxLength, definition.label, definition.isArray) ?? []),
  ];

  return errors.length > 0 ? errors : undefined;
}

async function runAsyncValidation(value: unknown, definition: ValidationDefinition) {
  if (isValueEmpty(value)) {
    return undefined;
  }

  return normalizeValidationErrors(await definition.validator?.(value));
}

export function createFieldValidators(definition: ValidationDefinition) {
  if (!hasValidation(definition)) {
    return undefined;
  }

  const triggers = Array.isArray(definition.validateOn)
    ? definition.validateOn
    : [definition.validateOn ?? "submit"];

  return triggers.reduce<FieldValidators>((validators, trigger) => {
    const syncKey = trigger === "blur"
      ? "onBlur"
      : trigger === "change"
        ? "onChange"
        : "onSubmit";
    const asyncKey = trigger === "blur"
      ? "onBlurAsync"
      : trigger === "change"
        ? "onChangeAsync"
        : "onSubmitAsync";
    // const dynamicSyncKey = trigger === "submit" ? "onDynamic" : undefined;
    // const dynamicAsyncKey = trigger === "submit" ? "onDynamicAsync" : undefined;

    if (
      definition.required ||
      definition.pattern ||
      definition.minLength !== undefined ||
      definition.maxLength !== undefined
    ) {
      validators[syncKey] = ({ value }) => runSyncValidation(value, definition);

			// if (dynamicSyncKey) {
			// 	validators[dynamicSyncKey] = ({ value }) => runSyncValidation(value, definition);
			// }
    }

    if (definition.validator) {
      validators[asyncKey] = ({ value }) => runAsyncValidation(value, definition);

			// if (dynamicAsyncKey) {
			// 	validators[dynamicAsyncKey] = ({ value }) => runAsyncValidation(value, definition);
			// }
    }

    return validators;
  }, {});
}
