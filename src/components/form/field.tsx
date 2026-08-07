import {
	FieldDescription,
	FieldError,
	FieldLabel,
	Field as FieldRoot,
} from "#/components/ui/field";
import type {
	FieldRecord,
	FieldType as TFieldType,
	LinkedFieldEffect,
	LinkedFieldUpdate,
} from "./config";
import { FieldType } from "./type";
import { withForm } from "./hooks";
import { FieldList } from "./fieldlist";
import { FieldSet } from "./fieldset"
import { cn } from "@/lib/utils";
import { evaluateCondition } from "./conditions";
import type { FormErrors } from "./validator";
import { createFieldValidators, getErrorsForPath } from "./validator";

export const Field = withForm({
	defaultValues: {},
	props: {
		field: {},
		name: "",
		errors: {},
	} as {
		field: Exclude<TFieldType, FieldRecord>;
		name: string;
		errors?: FormErrors;
	},
	render: ({ form, field, name, errors }) => {
		const shouldSubscribeToValues = hasValueDependencies(field);

		const handleLinkedValueChange = (value: unknown, handleChange: (value: unknown) => void) => {
			handleChange(value);

			const linked = normalizeLinkedEffects(field.linked);
			if (linked.length === 0) {
				return;
			}

			const nextValues = setValueAtPath(
				(form.state.values ?? {}) as Record<string, unknown>,
				name,
				value,
			);

			linked.forEach((effect) => {
				const updates = normalizeLinkedUpdates(
					effect({
						name,
						value,
						values: nextValues,
					}),
				);

				updates.forEach((update) => {
					if (!update.path || update.path === name) {
						return;
					}

					form.setFieldValue(update.path, update.value as never, {
						dontRunListeners: true,
						dontUpdateMeta: true,
						dontValidate: true,
					});
					form.setFieldMeta(update.path, (prev) => ({
						...prev,
						isValidating: false,
						isTouched: false,
						isBlurred: false,
						isDirty: false,
						isPristine: true,
						isValid: true,
						errors: [],
						errorMap: {},
						errorSourceMap: {},
					}));
				});
			});
		};

		const isGrouped = typeof field?.type !== "string";
		if (isGrouped) {
			if (typeof field === "object") {
				return (
					<div className="flex gap-x-4">
						{Object.entries(field ?? {}).map(([key, fielditem]) => {
							return (
								<Field
									key={key}
									form={form}
									errors={errors}
									field={fielditem as Exclude<TFieldType, FieldRecord>}
									name={name}
								/>
							);
						})}
					</div>
				);
			} else return null;
		}

		function renderFieldWithValues(formValues: Record<string, unknown>) {
			return (() => {
			if (field.type === "hidden") {
				return (
					<form.AppField
						name={name}
						defaultValue={typeof field.defaultValue === "function" ? undefined : field.defaultValue as any}
						children={(tanstack_field) => (
							<FieldType
								id={name}
								name={tanstack_field.name}
								value={tanstack_field.state.value}
								formValues={formValues}
								onBlur={tanstack_field.handleBlur}
								onValueChange={tanstack_field.handleChange}
								{...field}
							/>
						)}
					/>
				);
			}
			if (field.type === "fieldset") {
				return (
					<FieldSet
						label={field.label}
						description={field.description}
						name={name}
						form={form}
						errors={errors}
						defaultValue={typeof field.defaultValue === "function" ? undefined : field.defaultValue as any}
						fields={field.fields}
					/>
				);
			} else if (field.type === "fieldlist") {
				if (!field.field?.type) {
					return <>Define Repeatable Field Type</>
				}

				return (
					<FieldList
						name={name}
						errors={errors}
						form={form}
						label={field.label}
						variant={field.variant}
						required={field.required}
						minLength={field.minLength}
						maxLength={field.maxLength}
						validator={field.validator}
						validateOn={field.validateOn}
						description={field.description}
						field={field.field}
						defaultValue={typeof field.defaultValue === "function" ? undefined : field.defaultValue as any}
					/>
				)
			} else if (field.type === "checkbox-group" || field.type === "radio-group") {
				return (
					<form.AppField
						name={name}
						defaultValue={typeof field.defaultValue === "function" ? undefined : field.defaultValue as any}
						validators={createFieldValidators({
							label: field.label,
							required: field.required,
							pattern: field.pattern,
							minLength: field.minLength,
							maxLength: field.maxLength,
							validator: field.validator,
							validateOn: field.validateOn,
							isArray: field.type === "checkbox-group",
						})}
						children={(tanstack_field) => {
							const externalErrors = getErrorsForPath(errors, name);
							const fieldErrors = mergeErrors(
								tanstack_field.state.meta.errors,
								externalErrors,
							);

							const isInvalid =
								externalErrors.length > 0 ||
								(tanstack_field.state.meta.isTouched && !tanstack_field.state.meta.isValid)
							return <FieldRoot className="flex flex-col w-full" >
								<FieldType
									name={tanstack_field.name}
									id={tanstack_field.name}
									value={tanstack_field.state.value}
									formValues={formValues}
									onBlur={tanstack_field.handleBlur}
									onValueChange={(value: unknown) => handleLinkedValueChange(value, tanstack_field.handleChange)}
									aria-invalid={isInvalid}
									placeholder={field.placeholder}
									{...field}
								/>
								<FieldError errors={fieldErrors} />
							</FieldRoot>
						}}
					/>
				)
			} else {
				return (
					<form.AppField
						name={name}
						defaultValue={typeof field.defaultValue === "function" ? undefined : field.defaultValue as any}
						validators={createFieldValidators({
							label: field.label,
							required: field.required,
							pattern: field.pattern,
							minLength: field.minLength,
							maxLength: field.maxLength,
							validator: field.validator,
							validateOn: field.validateOn,
							skipRequired: field.type === "checkbox" || field.type === "switch",
						})}
						children={(tanstack_field) => {
							const externalErrors = getErrorsForPath(errors, name);
							const fieldErrors = mergeErrors(
								tanstack_field.state.meta.errors,
								externalErrors,
							);

							const isInvalid =
								externalErrors.length > 0 ||
								(tanstack_field.state.meta.isTouched && !tanstack_field.state.meta.isValid)

							return (
								<FieldRoot data-invalid={isInvalid}>
									<div
										className={cn(
											"flex w-full gap-1",
											field.type === "checkbox" ? "" : "flex-col-reverse",
										)}
									>
										<FieldType
											id={name}
											name={tanstack_field.name}
											value={tanstack_field.state.value}
											formValues={formValues}
											onBlur={tanstack_field.handleBlur}
											onValueChange={(value: unknown) => handleLinkedValueChange(value, tanstack_field.handleChange)}
											aria-invalid={isInvalid}
											placeholder={field.placeholder}
											{...field}
										/>
										<FieldLabel htmlFor={name}>{field.label} {field.required && <span className="text-red-500">*</span>}</FieldLabel>
									</div>
									{field.description && <FieldDescription>
										{field.description}
									</FieldDescription>}
									{isInvalid && <FieldError errors={fieldErrors} />}
								</FieldRoot>
							)
						}}
					/>
				)
			}
			})();
		}

		if (field.showIf || shouldSubscribeToValues) {
			return (
				<form.Subscribe
					selector={(state) => state.values}
				>
					{(values) => {
						if (field.showIf) {
							const isVisible = evaluateCondition(
								resolveRelativeCondition(field.showIf!, name),
								values,
							);
							if (!isVisible) return null;
						}
						return renderFieldWithValues(values as Record<string, unknown>);
					}}
				</form.Subscribe>
			);
		}
		return renderFieldWithValues((form.state.values ?? {}) as Record<string, unknown>);
	}
})

function resolveRelativeCondition(
	condition: Parameters<typeof evaluateCondition>[0],
	name: string,
): Parameters<typeof evaluateCondition>[0] {
	if (!Array.isArray(condition)) {
		return condition;
	}

	if (typeof condition[0] === "string" && condition.length === 3) {
		const [path, operator, value] = condition;
		if (!path.startsWith("./")) {
			return condition;
		}
		const parentPath = name.replace(/(?:\.|\[)[^.\[]+$/, "");
		return [`${parentPath}.${path.slice(2)}`, operator, value] as Parameters<typeof evaluateCondition>[0];
	}

	return condition.map((part) =>
		Array.isArray(part) ? resolveRelativeCondition(part as Parameters<typeof evaluateCondition>[0], name) : part,
	) as Parameters<typeof evaluateCondition>[0];
}

function normalizeLinkedEffects(linked?: LinkedFieldEffect | LinkedFieldEffect[]) {
	if (!linked) {
		return [] as LinkedFieldEffect[];
	}

	return Array.isArray(linked) ? linked : [linked];
}

function normalizeLinkedUpdates(updates: LinkedFieldUpdate | LinkedFieldUpdate[] | void) {
	if (!updates) {
		return [] as LinkedFieldUpdate[];
	}

	return Array.isArray(updates) ? updates : [updates];
}

function hasValueDependencies(field: Exclude<TFieldType, FieldRecord>) {
	return Array.isArray(field.dependsOn) && field.dependsOn.length > 0;
}

function setValueAtPath(values: Record<string, unknown>, path: string, value: unknown) {
	const nextValues = { ...values };
	const segments = path
		.replace(/\[(\d+)\]/g, ".$1")
		.split(".")
		.filter(Boolean);

	if (segments.length === 0) {
		return nextValues;
	}

	let cursor: Record<string, unknown> = nextValues;

	for (let index = 0; index < segments.length - 1; index += 1) {
		const segment = segments[index];
		const current = cursor[segment];

		if (!current || typeof current !== "object") {
			cursor[segment] = {};
		}

		cursor = cursor[segment] as Record<string, unknown>;
	}

	cursor[segments[segments.length - 1]] = value;

	return nextValues;
}

function mergeErrors(
	tanstackErrors: unknown[] | undefined,
	externalErrors: string[],
) {
	return [
		...(tanstackErrors ?? []).map(normalizeError),
		...externalErrors.map((message) => ({ message })),
	];
}

function normalizeError(error: unknown): { message?: string } | undefined {
	if (typeof error === "string") {
		return { message: error };
	}
	if (Array.isArray(error)) {
		return { message: error.filter((value) => typeof value === "string").join(", ") };
	}
	if (error && typeof error === "object" && "message" in error) {
		return error as { message?: string };
	}
	return undefined;
}
