import type { FieldRecord, FieldType } from "./config";
import { cn } from "@/lib/utils";
import { Field } from "./field";
import { withForm } from "./hooks";
import type { FormErrors } from "./validator";

export function isFieldGroup(field: FieldType): field is FieldRecord {
  return (
    typeof field?.type !== "string" ||
    field?.type === undefined ||
    field?.type === null
  );
}

export const Fields = withForm({
	defaultValues: {},
	props: {
		fields: {},
		className: "",
		errors: {},
	} as {
		fields: FieldRecord;
		className?: string;
		errors?: FormErrors;
	},
	render: ({ form, className, fields, errors }) => {
		return (
			<div className={cn("flex min-w-0 gap-x-4", className)}>
				{Object.entries(fields).map(
					([id, value]: [string, FieldRecord[string]]) => {
						// DOESN"T DO NESTED GROUPS CHECK RENDERING
						if (isFieldGroup(value))
							return (
								<Fields
									form={form}
									className="flex min-w-0 flex-col gap-y-4"
									key={id}
									errors={errors}
									fields={value}
								/>
							);
						return (
							<Field
								form={form}
								key={id}
								errors={errors}
								field={value as Exclude<FieldType, FieldRecord>}
								name={id}
							/>
						);
					}
				)}
			</div>
		);
	}
});
