"use client";
import { useCallback, useId, useMemo, useState } from "react";
import { revalidateLogic } from "@tanstack/form-core";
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

export default function Form<const T extends FieldRecord>({
	id,
	children,
	fields,
	onSubmit,
	errors: initialErrors,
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
	fields: T;
} & Omit<React.ComponentProps<"form">, "onSubmit" | "children">) {
	const generatedId = useId();
	const [errors, setErrors] = useState<FormErrors>(initialErrors ?? {});
	const defaultValues = useMemo(() => deriveFieldRecordDefaultValues(fields), [fields]);
	const form = useForm({
		formId: id ?? generatedId,
		defaultValues: defaultValues as Record<string, unknown>,
		validationLogic: revalidateLogic(),
		async onSubmit({ value }) {
			await onSubmit(value as InferFormShape<T>, setErrors);
		}
	});

	const resolvedErrors = initialErrors ?? errors;

	const Render: RenderComponent = useCallback(({ path, className }: RenderProps = {}) => {
		if (!path) {
			return (
				<Fields
					form={form}
					className={className ?? "flex flex-col gap-y-4"}
					errors={resolvedErrors}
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
					errors={resolvedErrors}
					fields={field}
				/>
			);
		}

		return (
			<Field
				form={form}
				errors={resolvedErrors}
				field={field as Exclude<FieldType, FieldRecord>}
				name={path}
			/>
		);
	}, [form, resolvedErrors, fields]);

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
						errors={resolvedErrors}
						fields={fields}
					/>
						{children ? <>{children}</> : <Button className="mt-4" type="submit"> Submit </Button>}
				</>
			)}
		</form>
	);
}
