import {
  CalendarIcon,
  CheckSquare,
  MousePointerClick,
  Type,
  TextIcon,
  ListOrdered as ListOrderedIcon,
  GroupIcon,
  Minus as MinusIcon,
  ToggleLeft as ToggleLeftIcon,
  ListChecks as ListChecksIcon,
  ListChecks as ListCheckIcon,
  TextSearch as TextSearchIcon,
  Pi as PiIcon,
  FileUp as FileUpIcon,
} from "@hugeicons/core-free-icons";
import type { QueryExpression } from "./conditions";
import type {
  FieldLengthConstraint,
  FieldPattern,
  FieldValidator,
  ValidationTrigger,
} from "./validator";
import type { FileMetadata } from "#/hooks/use-file-upload";
import type { Country } from "react-phone-number-input";
import type { InputHTMLAttributes } from "react";

export const fieldTypesRecord = {
  text: {
    label: "Text",
    icon: Type,
    description: "A single line text input.",
    dataType: "string" as const,
  },
  hidden: {
    label: "Hidden",
    icon: Type,
    description: "A hidden form value.",
    dataType: "string" as const,
  },
  number: {
    label: "Number",
    icon: PiIcon,
    description: "A numeric input.",
    dataType: "number" as const,
  },
  textarea: {
    label: "Long Text",
    icon: TextIcon,
    description: "A multi-line text area.",
    dataType: "string" as const,
  },
  select: {
    label: "Select Menu",
    icon: MousePointerClick,
    description: "A dropdown select.",
    dataType: "string" as const,
  },
  "native-select": {
    label: "Native Select",
    icon: MousePointerClick,
    description: "A single-value select rendered with the platform's native picker.",
    dataType: "string" as const,
  },
  combobox: {
    label: "Combobox",
    icon: TextSearchIcon,
    description: "An input combined with a list of predefined items to select.",
    dataType: "string" as const,
	},
  date: {
    label: "Date",
    icon: CalendarIcon,
    description: "A date picker.",
    dataType: "date" as const,
	},
  "calendar-date": {
    label: "Calendar date",
    icon: CalendarIcon,
    description: "A calendar day as a YYYY-MM-DD string, tied to no time zone.",
    dataType: "string" as const,
	},
  "date-range": {
    label: "Date range",
    icon: CalendarIcon,
    description: "A date range picker.",
    dataType: "date-range" as const,
	},
  time: {
    label: "Time",
    icon: CalendarIcon,
    description: "A time picker.",
    dataType: "time" as const,
	},
  duration: {
    label: "Duration",
    icon: PiIcon,
    description: "A duration in minutes.",
    dataType: "duration" as const,
	},
  slider: {
    label: "Slider",
    icon: MinusIcon,
    description: "Range input",
    dataType: "number" as const,
  },
  switch: {
    label: "Switch",
    icon: ToggleLeftIcon,
    description: "indicates on or off.",
    dataType: "boolean" as const,
  },
  checkbox: {
    label: "Checkbox",
    icon: CheckSquare,
    description: "A boolean checkbox.",
    dataType: "boolean" as const,
  },
  "checkbox-group": {
    label: "Checkbox Group",
    icon: ListChecksIcon,
    description:
      "A group of checkboxes where multiple options can be selected.",
    dataType: "array" as const,
  },
  "radio-group": {
    label: "Radio Group",
    icon: ListCheckIcon,
    description:
      "A set of checkable field where no more than one of the field can be checked at a time.",
    dataType: "string" as const,
  },
  file: {
    label: "File Upload",
    icon: FileUpIcon,
    description: "A file upload input.",
    dataType: "file" as const,
  },
	"uploadthing-image": {
		label: "Image Upload",
		icon: FileUpIcon,
		description: "UploadThing image upload.",
		dataType: "string" as const,
	},
	"uploadthing-video": {
		label: "Video Upload",
		icon: FileUpIcon,
		description: "UploadThing video upload.",
		dataType: "string" as const,
	},
	"uploadthing-files": {
		label: "File Upload (multi)",
		icon: FileUpIcon,
		description: "UploadThing multi-file upload.",
		dataType: "array" as const,
	},
	"uploadthing-file": {
		label: "File Upload (single)",
		icon: FileUpIcon,
		description: "UploadThing single-file upload.",
		dataType: "string" as const,
	},
  fieldset: {
    label: "FieldSet",
    icon: GroupIcon,
    description: "A group of related fields.",
    dataType: "object" as const,
  },
  fieldlist: {
    label: "Field List",
    icon: ListOrderedIcon,
    description: "A list of fields.",
    dataType: "array" as const,
  },
} as const;

type FieldTypeId = keyof typeof fieldTypesRecord;

export const fieldTypes = Object.keys(fieldTypesRecord).map((fieldTypeId) => {
  return {
    id: fieldTypeId,
    ...fieldTypesRecord[fieldTypeId as FieldTypeId],
  };
});

export function getFieldType(id: FieldTypeId = "text") {
  return { ...fieldTypesRecord[id], id };
}

// Type mapping from 'dataType' to actual TypeScript types
type DataTypeToType = {
  string: string;
  number: number;
  date: Date;
  boolean: boolean;
	file: FileMetadata[];
	object: Record<string, unknown>;
	array: Array<unknown>;
	"date-range": DateRangeValue;
	time: string;
	duration: number;
	null: null;
};

// Type mapping from field id to dataType
type FieldTypeToDataType = {
  [T in keyof typeof fieldTypesRecord as T]: (typeof fieldTypesRecord)[T]["dataType"];
};

export function getDataType<T extends keyof FieldTypeToDataType>(
  type: T,
): FieldTypeToDataType[T] {
  return fieldTypesRecord[type].dataType as FieldTypeToDataType[T];
}

type FieldTypeToDataValue = {
  [T in keyof typeof fieldTypesRecord as T]: DataTypeToType[(typeof fieldTypesRecord)[T]["dataType"]];
};

export function getFieldValue<T extends keyof FieldTypeToDataValue>(
  value: string,
  type: T,
): FieldTypeToDataValue[T] {
  const dataType = fieldTypesRecord[type]?.dataType;
  switch (dataType) {
    case "string":
      return value as FieldTypeToDataValue[T];
    case "number":
      return Number(value) as FieldTypeToDataValue[T];
    case "date":
      return new Date(value) as FieldTypeToDataValue[T];
    case "date-range":
      return value as FieldTypeToDataValue[T];
    case "time":
      return value as FieldTypeToDataValue[T];
    case "duration":
      return Number(value) as FieldTypeToDataValue[T];
    case "boolean":
      if (typeof value === "string")
        return (value === "on") as FieldTypeToDataValue[T];
      return value as FieldTypeToDataValue[T];
    case "file":
      return value as FieldTypeToDataValue[T];
    case "array":
    case "object":
    default:
      return value as FieldTypeToDataValue[T];
  }
}

export type LinkedFieldUpdate = {
  path: string;
  value: unknown;
};

export type LinkedFieldEffectContext = {
  name: string;
  value: unknown;
  values: Record<string, unknown>;
};

export type LinkedFieldEffect = (
  context: LinkedFieldEffectContext,
) => LinkedFieldUpdate | LinkedFieldUpdate[] | void;

export type ResolverContext = {
	name: string;
	values: Record<string, unknown>;
	getValue: (path: string) => unknown;
};

type BaseFieldType = {
  label?: string;
  description?: string;
	disabled?: boolean;
	loading?: boolean;
  required?: boolean | string;
	placeholder?: string;
	className?: string;
	showIf?: QueryExpression;
	linked?: LinkedFieldEffect | LinkedFieldEffect[];
	dependsOn?: string[];
	validateOn?: ValidationTrigger | ValidationTrigger[];
  minLength?: FieldLengthConstraint;
  maxLength?: FieldLengthConstraint;
	// min={field.min}
  // max={field.max}
  pattern?: FieldPattern;

  validator?: FieldValidator;
};

export type TextVariant = "default" | "password" | "email" | "otp" | "phone";

export type DateRangeValue = {
	from?: Date;
	to?: Date;
};

export type TimeSlotSettings = {
	from?: string;
	to?: string;
	interval?: number;
};

export type DurationSettings = {
	min?: number;
	max?: number;
	interval?: number;
};

export type TimeFieldVariant = "select" | "input";
export type DurationFieldVariant = "select" | "numeric-input";

type TextField = BaseFieldType & {
	type: "text";
	variant?: TextVariant;
	defaultValue?: Resolvable<string>;
	autoComplete?: InputHTMLAttributes<HTMLInputElement>["autoComplete"];
	inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
	showPasswordToggle?: boolean;
	defaultCountry?: Country;
};

export type Resolvable<T, TContext = void> = T | ((context: TContext) => T | Promise<T>);

export type SelectItem = {
  label: string;
  value: string;
  description?: string;
	disabled?: boolean;
};

type SelectableField = {
  type: "select" | "combobox";
	items: Resolvable<SelectItem[], ResolverContext>;
} & (
  | {
      multiple: true;
      defaultValue?: Resolvable<string[]>;
    }
  | {
      multiple?: false | undefined;
      defaultValue?: Resolvable<string>;
    }
);

type NativeSelectField = {
  type: "native-select";
	items: Resolvable<SelectItem[], ResolverContext>;
  defaultValue?: Resolvable<string>;
};

type CheckboxGroupField = {
  type: "checkbox-group";
	items: Resolvable<SelectItem[], ResolverContext>;
  defaultValue?: Resolvable<string[]>;
};

export type FieldsetField<T extends FieldRecord = FieldRecord> = {
  type: "fieldset";
	label?: string;
	fields: T;
  defaultValue?: Resolvable<InferFieldValue<T>>;
  placeholder?: never;
};

export type FieldlistField = {
  type: "fieldlist";
  label: string;
	field: FieldType;
	variant?: 'enhanced';
  defaultValue?: Resolvable<Array<
    Date | string | number | boolean | File | Record<string, any> | null
  >>;
  placeholder?: never;
};

export interface FieldRecord {
  [key: string]: FieldType;
}

export type FieldType =
  | {
      [K in FieldTypeId as K]: (K extends "select" | "combobox"
        ? SelectableField
        : K extends "native-select"
          ? NativeSelectField
        : K extends "checkbox-group"
          ? CheckboxGroupField
		: K extends "uploadthing-image"
		? {
			endpoint?: "imageUploader" | "photo" | "feedbackScreenshot";
			accept?: string;
			maxFiles?: number;
			maxSize?: number;
			className?: string;
		}
		: K extends "uploadthing-video"
		? {
			endpoint?: "testimonialVideo";
			accept?: string;
			maxFiles?: number;
			className?: string;
		}
		: K extends "uploadthing-file"
		? {
			endpoint?: "licenseDocuments";
			accept?: string;
			maxFiles?: number;
			className?: string;
		}
		: K extends "uploadthing-files"
		? {
			endpoint?: "licenseDocuments";
			accept?: string;
			maxFiles?: number;
			multiple?: boolean;
			className?: string;
		}
          : K extends "file"
            ? {
			accept?: string;
			image?: boolean;
			native?: boolean;
			maxFiles?: number;
			maxSize?: number;
			multiple?: boolean;
			simulateUpload?: boolean;
			className?: string;
              }
          : K extends "radio-group"
            ? {
                type: "radio-group";
			items: Resolvable<SelectItem[], ResolverContext>;
                defaultValue?: Resolvable<string>;
              }
            : K extends "time"
              ? {
				variant?: TimeFieldVariant;
				slots?: TimeSlotSettings;
              }
              : K extends "duration"
                ? {
				variant?: DurationFieldVariant;
				min?: number;
				max?: number;
				interval?: number;
                }
            : K extends "fieldset"
              ? FieldsetField
              : K extends "fieldlist"
                ? FieldlistField
                : {}) &
        BaseFieldType & {
          type: K;
        } & (K extends
          | "select"
          | "native-select"
          | "combobox"
          | "checkbox-group"
          | "radio-group"
          | "fieldset"
          | "fieldlist"
          ? {}
          : K extends "text"
          ? never
          : K extends "date"
          ? {
              defaultValue?: Resolvable<Date>;
            }
          : K extends "calendar-date"
          ? {
              defaultValue?: Resolvable<string>;
              /** Earliest and latest allowed day, as YYYY-MM-DD. */
              min?: string;
              max?: string;
            }
          : K extends "time"
          ? {
              defaultValue?: Resolvable<string>;
            }
          : K extends "duration"
          ? {
              defaultValue?: Resolvable<number>;
            }
          : {
              defaultValue?: Resolvable<DataTypeToType[FieldTypeToDataType[K]]>;
            });
    }[FieldTypeId]
  | TextField
  | FieldRecord;

// type LabelToId<S extends string> =
// 	S extends `${infer First} ${infer Rest}`
// 	? `${Lowercase<First>}-${LabelToId<Rest>}`
// 	: Lowercase<S>;

// Utility type to infer the form data structure from field configuration
type InferNestedFields<T extends Record<string, FieldType>> = {
  [K in keyof T]: T[K] extends {
    type: infer D extends keyof FieldTypeToDataValue;
  }
    ? FieldTypeToDataValue[D]
    : never;
};

type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

type Flatten<T extends Record<string, FieldType>> = UnionToIntersection<
  {
    [K in keyof T]: T[K] extends Record<string, FieldType>
      ? { [I in keyof T[K]]: T[K][I] }
      : { [P in K]: T[K] };
  }[keyof T]
>;

export type FlattenInferFieldValue<
  T extends FieldType | Record<string, FieldType>,
> =
  T extends Record<string, FieldType>
    ? {
        [K in keyof Flatten<T>]: Flatten<T>[K] extends FieldlistField
          ? Array<InferFieldValue<Flatten<T>[K]["field"]>>
          : Flatten<T>[K] extends SelectableField
            ? Flatten<T>[K]["multiple"] extends true
              ? Array<string>
              : string
            : Flatten<T>[K] extends CheckboxGroupField
              ? Array<string>
              : Flatten<T>[K] extends FieldsetField
                ? InferNestedFields<Flatten<T>[K]["fields"]>
                : Flatten<T>[K] extends {
                      type: infer D extends keyof FieldTypeToDataValue;
                    }
                  ? FieldTypeToDataValue[D]
                  : never;
      }
    : T extends FieldlistField
      ? Array<InferFieldValue<T["field"]>>
      : T extends SelectableField
        ? T["multiple"] extends true
          ? Array<string>
          : string
        : T extends CheckboxGroupField
          ? Array<string>
          : T extends FieldsetField
            ? InferNestedFields<T["fields"]>
            : T extends { type: infer D extends keyof FieldTypeToDataValue }
              ? FieldTypeToDataValue[D]
              : never;

export type InferFieldValue<T extends FieldType | Record<string, FieldType>> =
  T extends Record<string, FieldType>
    ? {
        [K in keyof T]: T[K] extends FieldlistField
          ? Array<InferFieldValue<T[K]["field"]>>
          : T[K] extends SelectableField
            ? T[K]["multiple"] extends true
              ? Array<string>
              : string
            : T[K] extends CheckboxGroupField
              ? Array<string>
              : T[K] extends FieldsetField
                ? InferNestedFields<T[K]["fields"]>
                : T[K] extends {
                      type: infer D extends keyof FieldTypeToDataValue;
                    }
                  ? FieldTypeToDataValue[D]
                  : never;
      }
    : T extends FieldlistField
      ? Array<InferFieldValue<T["field"]>>
      : T extends SelectableField
        ? T["multiple"] extends true
          ? Array<string>
          : string
        : T extends CheckboxGroupField
          ? Array<string>
          : T extends FieldsetField
            ? InferNestedFields<T["fields"]>
            : T extends { type: infer D extends keyof FieldTypeToDataValue }
              ? FieldTypeToDataValue[D]
              : never;

type FieldError<T extends FieldTypeToDataValue[keyof FieldTypeToDataValue]> = {
  value: T;
  message?: string;
}[];

type InferNestedFieldsError<T extends Record<string, FieldType>> = {
  [K in keyof T]: T[K] extends {
    type: infer D extends keyof FieldTypeToDataValue;
  }
    ? FieldError<FieldTypeToDataValue[D]>
    : never;
};

type InferFieldError<T extends FieldType | Record<string, FieldType>> =
  T extends Record<string, FieldType>
    ? {
        [K in keyof T]: T[K] extends FieldlistField
          ? Array<InferFieldError<T[K]["field"]>>
          : T[K] extends SelectableField
            ? T[K]["multiple"] extends true
              ? FieldError<Array<string>>
              : FieldError<string>
            : T[K] extends CheckboxGroupField
              ? FieldError<string>
              : T[K] extends FieldsetField
                ? InferNestedFieldsError<T[K]["fields"]>
                : T[K] extends {
                      type: infer D extends keyof FieldTypeToDataValue;
                    }
                  ? FieldError<FieldTypeToDataValue[D]>
                  : never;
      }
    : T extends FieldlistField
      ? Array<InferFieldError<T["field"]>>
      : T extends SelectableField
        ? T["multiple"] extends true
          ? FieldError<Array<string>>
          : FieldError<string>
        : T extends CheckboxGroupField
          ? FieldError<Array<string>>
          : T extends FieldsetField
            ? InferNestedFieldsError<T["fields"]>
            : T extends { type: infer D extends keyof FieldTypeToDataValue }
              ? FieldError<FieldTypeToDataValue[D]>
              : never;

export type FlattenInferFieldError<
  T extends FieldType | Record<string, FieldType>,
> =
  T extends Record<string, FieldType>
    ? {
        [K in keyof Flatten<T>]: Flatten<T>[K] extends FieldlistField
          ? Array<InferFieldError<Flatten<T>[K]["field"]>>
          : Flatten<T>[K] extends SelectableField
            ? Flatten<T>[K]["multiple"] extends true
              ? FieldError<Array<string>>
              : FieldError<string>
            : Flatten<T>[K] extends CheckboxGroupField
              ? FieldError<Array<string>>
              : Flatten<T>[K] extends FieldsetField
                ? InferNestedFieldsError<Flatten<T>[K]["fields"]>
                : Flatten<T>[K] extends {
                      type: infer D extends keyof FieldTypeToDataValue;
                    }
                  ? FieldError<FieldTypeToDataValue[D]>
                  : never;
      }
    : T extends FieldlistField
      ? Array<InferFieldError<T["field"]>>
      : T extends SelectableField
        ? T["multiple"] extends true
          ? FieldError<Array<string>>
          : FieldError<string>
        : T extends CheckboxGroupField
          ? FieldError<Array<string>>
          : T extends FieldsetField
            ? InferNestedFieldsError<T["fields"]>
            : T extends { type: infer D extends keyof FieldTypeToDataValue }
              ? FieldError<FieldTypeToDataValue[D]>
              : never;
