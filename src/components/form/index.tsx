"use client";
import { useCallback, useId, useMemo } from "react";
import { revalidateLogic } from "@tanstack/form-core";
import { useControllableState } from "@radix-ui/react-use-controllable-state";
import { Fields, isFieldGroup } from "./fields";
import { Field } from "./field";
import {
	type FieldRecord,
	type FieldType,
} from "./config";
import type { InferFormShape } from "./schema";
import { useForm } from "./hooks";
import { type FormErrors } from "./validator";
import { deriveFieldRecordDefaultValues } from "./defaultvalue";
import { Button } from "../ui/button";

type RenderProps = {
	path?: string;
	className?: string;
};

type RenderComponent = (props: RenderProps) => React.ReactNode;

type FormChildren =
	| React.ReactNode
	| ((Render: RenderComponent) => React.ReactNode);

function isRenderProp(children: FormChildren): children is (Render: RenderComponent) => React.ReactNode {
	return typeof children === "function";
}

function collectValidationErrors(formApi: { state: { fieldMeta: Record<string, { errors?: unknown[] } | undefined> } }): FormErrors {
	const validationErrors: FormErrors = {};

	for (const [path, meta] of Object.entries(formApi.state.fieldMeta)) {
		const fieldErrors = meta?.errors?.filter(Boolean).map((fieldError) => String(fieldError));
		if (fieldErrors?.length) {
			validationErrors[path] = fieldErrors;
		}
	}

	return validationErrors;
}

export default function Form<const T extends FieldRecord>({
	id,
	children,
	fields,
	onSubmit,
	errors: initialErrors,
	defaultValues: initialValues,
	onValuesChange,
	onSubmitInvalid,
	...props
}: {
	children?: FormChildren;
	onSubmit: (
		data: InferFormShape<T>,
		setErrors: React.Dispatch<
			React.SetStateAction<FormErrors>
		>,
	) => Promise<void> | void;
	errors?: FormErrors;
		onSubmitInvalid?: (errors: FormErrors) => void;
		defaultValues?: Record<string, unknown>;
		onValuesChange?: (values: Record<string, unknown>) => void;
	fields: T;
} & Omit<React.ComponentProps<"form">, "onSubmit" | "children">) {
	const generatedId = useId();
	const [errors, setErrors] = useControllableState({
		prop: initialErrors,
		defaultProp: {},
		caller: "Form",
	});
	const defaultValues = useMemo(
		() => ({ ...deriveFieldRecordDefaultValues(fields), ...initialValues }),
		[fields, initialValues],
	);
	const form = useForm({
		formId: id ?? generatedId,
		defaultValues: defaultValues as Record<string, unknown>,
		validationLogic: revalidateLogic(),
		listeners: onValuesChange
			? { onChange: ({ formApi }) => onValuesChange(formApi.state.values as Record<string, unknown>) }
			: undefined,
		async onSubmit({ value }) {
			setErrors({});
			await onSubmit(value as InferFormShape<T>, setErrors);
		},
		onSubmitInvalid({ formApi }) {
			const validationErrors = collectValidationErrors(formApi);
			setErrors(validationErrors);
			onSubmitInvalid?.(validationErrors);
		},
	});


	const Render: RenderComponent = useCallback(({ path, className }: RenderProps = {}) => {
		if (!path) {
			return (
				<Fields
					form={form}
					className={className ?? "flex flex-col gap-y-4"}
					errors={errors}
					fields={fields}
				/>
			);
		}

		const field = fields[path];
		if (!field) return null;

		if (isFieldGroup(field)) {
			return (
				<Fields
					form={form}
					className={className ?? "flex flex-col gap-y-4"}
					errors={errors}
					fields={field}
				/>
			);
		}

		return (
			<Field
				form={form}
				errors={errors}
				field={field as Exclude<FieldType, FieldRecord>}
				name={path}
			/>
		);
	}, [form, errors, fields]);

	const hasRenderProp = isRenderProp(children);

	return (
		<form
			id={form.formId}
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className={props.className} {...props}
		>
			{hasRenderProp ? (
				children(Render)
			) : (
				<>
					<Fields
						form={form}
						className="flex flex-col gap-y-4"
							errors={errors}
						fields={fields}
					/>
						{children ? <>{children}</> : <Button className="mt-4" type="submit"> Submit </Button>}
				</>
			)}
		</form>
	);
}
