import { Field } from "./field";
import type { FieldRecord, FieldsetField, FieldType } from "./config";
import {
	FieldSet as Fieldset,
	FieldLegend as FieldsetLegend,
} from "#/components/ui/field";
import { cn } from "@/lib/utils";
import { withForm } from "./hooks";
import type { FormErrors } from "./validator";

function hasOwnDefaultKey(defaultValue: unknown, key: string) {
	return Boolean(
		defaultValue &&
		typeof defaultValue === "object" &&
		Object.prototype.hasOwnProperty.call(defaultValue, key),
	);
}

function withOverriddenDefault<T extends FieldType>(
	field: T,
	defaultValue: unknown,
	key: string,
): T {
	if (!hasOwnDefaultKey(defaultValue, key)) {
		return field;
	}

	return {
		...field,
		defaultValue: (defaultValue as Record<string, unknown>)[key] as any,
	} as T;
}

export const FieldSet = withForm({
	defaultValues: {},
	props: {
		label: "",
		description: "",
		fields: {},
		defaultValue: {},
		className: "",
		name: "",
		errors: {},
	} as {
		label?: string;
		description?: string;
		fields: FieldsetField["fields"];
		defaultValue?: any;
		className?: string;
		name?: string;
		errors?: FormErrors;
	},
	render: ({ form, fields, defaultValue, className, name, label, description, errors }) => {
		return (
			<Fieldset
				name={name}
				className={cn("max-w-none my-1 w-full p-1 gap-0", className)}
			>
				{label && <FieldsetLegend className="text-base mb-1">{label}</FieldsetLegend>}
				{description && (
					<p className="text-sm text-muted-foreground mb-2">{description}</p>
				)}
				<div className="flex flex-col gap-y-4 mt-2">
					{Object.entries(fields ?? {}).map(([id, fielditem]) => {
						const isGrouped = typeof fielditem?.type !== "string";
						if (isGrouped) {
							return (
								<div key={id} className="flex gap-x-4">
									{Object.entries(fielditem as FieldRecord).map(
										([sid, nestedField]: [string, FieldType]) => {
											const isGrouped = typeof nestedField?.type !== "string";
											// TODO: support deeper nesting
											if (isGrouped) return;
											return (
												<Field
													key={sid}
													form={form}
													errors={errors}
													field={withOverriddenDefault(nestedField, defaultValue, sid)}
													name={`${name}.${sid}`}
												/>
											);
										},
									)}
								</div>
							);
						}
						return (
							<Field
								key={id}
								form={form}
								errors={errors}
								field={
									withOverriddenDefault(fielditem, defaultValue, id)
								}
								name={`${name}.${id}`}
							/>
						);
					})}
				</div>
			</Fieldset>
		);
	}
})
