"use client";
import { useState } from "react";
import {
	type FieldRecord,
	type FieldlistField,
	type FieldType,
} from "./config";
import {
	createFieldValidators,
	type FieldLengthConstraint,
	type FieldValidator,
	getErrorsForPath,
	type ValidationTrigger,
} from "@/components/form/validator"
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
	CardAction,
	CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowDownIcon, ArrowUpIcon, DotIcon, Plus as PlusIcon, Trash as TrashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Field } from "./field";
import { cn } from "@/lib/utils";
import { withForm } from "./hooks";
import type { FormErrors } from "./validator";
import { FieldError } from "#/components/ui/field";
import { deriveFieldDefaultValue } from "./defaultvalue";
import { getValueAtPath } from "./use-resolvable-field";


export const FieldList = withForm({
	defaultValues: {},
	props: {
		label: undefined,
		description: undefined,
		field: {},
		className: "",
		defaultValue: [],
		value: [],
		name: "",
		required: false,
		minLength: undefined,
		maxLength: undefined,
		variant: undefined,
		validator: undefined,
		validateOn: undefined,
		errors: {},
	} as {
		className?: string;
		label?: string;
		description?: string;
		required?: boolean | string;
		minLength?: FieldLengthConstraint;
		maxLength?: FieldLengthConstraint;
		variant?: 'enhanced';
		validator?: FieldValidator;
		validateOn?: ValidationTrigger | ValidationTrigger[];
		defaultValue?: any[];
		field: FieldlistField["field"];
		name: string;
		errors?: FormErrors;
	},
	render: ({ form, field, name, variant, label, description, required, minLength, maxLength, validator, validateOn, defaultValue, errors, className }) => {
		if (!field) {
			return <div>Define Field</div>;
		}
		const initialDefaultValue = getValueAtPath(
			form.state.values as Record<string, unknown>,
			name,
		) === undefined
			? defaultValue
			: undefined;
		return (
			<form.AppField
				name={name}
				mode="array"
				defaultValue={initialDefaultValue}
				validators={createFieldValidators({
					label,
					required,
					minLength,
					maxLength,
					validator,
					validateOn,
					isArray: true,
				})}
			>
				{(tanstack_field) => {
					const fieldValue = Array.isArray(tanstack_field.state.value)
						? tanstack_field.state.value
						: [];
					const pushValue = tanstack_field.pushValue as (value: unknown) => void;
					const externalErrors = getErrorsForPath(errors, name);
					const fieldErrors = mergeErrors(
						tanstack_field.state.meta.errors,
						externalErrors,
					);

					// const hasFieldErrors = fieldErrors.length > 0;
					const isInvalid =
						fieldErrors.length > 0 ||
						(tanstack_field.state.meta.isTouched && !tanstack_field.state.meta.isValid)

					return (
						<Card className={cn("w-full", className, isInvalid && "border-destructive border ")}>
							<CardHeader>
								<CardTitle>{label}</CardTitle>
								{description && <CardDescription>{description}</CardDescription>}
								<CardAction>
									<Button
										type="button"
										onClick={() => {
											pushValue(deriveFieldDefaultValue(field));
										}}
										aria-label={`Add ${label ?? "item"}`}
										className="min-h-11"
										variant={(variant === 'enhanced') ? fieldValue.length === 0 ? 'secondary' : 'default' : 'default'}
									>
										{(variant === 'enhanced') ? fieldValue.length === 0 ? <><HugeiconsIcon icon={DotIcon} /> Enable</> : <><HugeiconsIcon icon={PlusIcon} /> Add </> : <><HugeiconsIcon icon={PlusIcon} /> Add </>}
									</Button>
								</CardAction>
							</CardHeader>
							{fieldValue.length === 0 ? <></> : <CardContent
								className={`mt-0 flex flex-col ${field.type === "fieldset" ? "gap-y-2" : "gap-y-4"}`}
							>
								{fieldValue.map((_, index) => {
									return (
										<form.AppField key={`${name}[${index}]`} name={`${name}[${index}]`}>
											{() => {
												return (
													<div className="relative">
														<div
															className={`absolute ${field.type === "fieldset" ? "top-0" : "-top-1"} right-0 flex items-center`}
														>
															<Button
																disabled={index === 0}
																size="icon"
																variant="ghost"
																type="button"
																className="size-11"
																aria-label={`Move ${label ?? "item"} ${index + 1} up`}
																onClick={() => {
																	tanstack_field.moveValue(index, index - 1);
																}}
															>
																<HugeiconsIcon icon={ArrowUpIcon}
																	className={`${field.type === "fieldset" ? "" : "size-4"}`}
																/>
															</Button>

															<Button
																disabled={index === fieldValue.length - 1}
																size="icon"
																variant="ghost"
																type="button"
																className="size-11"
																aria-label={`Move ${label ?? "item"} ${index + 1} down`}
																onClick={() => {
																	tanstack_field.moveValue(index, index + 1);
																}}
															>
																<HugeiconsIcon icon={ArrowDownIcon}
																	className={`${field.type === "fieldset" ? "" : "size-4"}`}
																/>
															</Button>
															<Button
																size="icon"
																variant="destructive"
																type="button"
																className="size-11 bg-rose-600/10 shadow-none hover:bg-rose-600/15"
																aria-label={`Remove ${label ?? "item"} ${index + 1}`}
																onClick={() => {
																	tanstack_field.removeValue(index);
																}}
															>
																<HugeiconsIcon icon={TrashIcon}
																	className={`${field.type === "fieldset" ? "" : "size-4"} text-rose-600`}
																/>
															</Button>
														</div>
														<Field
															form={form}
															errors={errors}
															field={{ ...field } as Exclude<FieldType, FieldRecord>}
															name={`${name}[${index}]`}
														/>
													</div>
												)
											}}
										</form.AppField>
									)
								})}
								{isInvalid && <FieldError errors={fieldErrors} />}
							</CardContent>}
						</Card>
					)
				}}
			</form.AppField>
		);
	}
});


export const FieldListLegacy = withForm({
	defaultValues: {},
	props: {
		label: undefined,
		description: undefined,
		field: {},
		className: "",
		defaultValue: [],
		value: [],
		name: "",
		errors: {},
	} as {
		className?: string;
		label?: string;
		description?: string;
		defaultValue?: any[];
		value?: any[];
		field: FieldlistField["field"];
		name?: string;
		errors?: FormErrors;
	},
	render: ({ form, field, name, value, defaultValue, className, label, description, errors }) => {
		if (!field) {
			return <div>Define Field</div>;
		}
		const [fieldlist, setFieldlist] = useState<{ id: string; value: any }[]>(
			(!!!value ? (defaultValue ?? []) : value)?.map((value, index) => ({
				id: `${name}[${index}]`,
				value,
			})),
		);

		function moveItem<T>([...arr]: T[], fromIndex: number, toIndex: number) {
			const startIndex = fromIndex < 0 ? arr.length + fromIndex : fromIndex;
			if (startIndex >= 0 && startIndex < arr.length) {
				const endIndex = toIndex < 0 ? arr.length + toIndex : toIndex;

				const [item] = arr.splice(fromIndex, 1);
				arr.splice(endIndex, 0, item);
			}
			return arr;
		}
		function insert(defaultValue?: any) {
			setFieldlist((prev) => [
				...prev,
				{
					id: `${name}[${prev.length}]`,
					value: defaultValue ?? deriveFieldDefaultValue(field),
				},
			]);
		}

		function remove(index: number) {
			setFieldlist((prev) => {
				const newList = [...prev];
				newList.splice(index, 1);
				return newList;
			});
		}

		function reorder({ from, to }: { from: number; to: number }) {
			setFieldlist((prev) => {
				return moveItem(prev, from, to);
			});
		}

		return (
			<Card className={cn(className, "w-full")}>
				<CardHeader>
					<CardTitle>{label}</CardTitle>
					{description && <CardDescription>{description}</CardDescription>}
					<CardAction>
						<Button
							type="button"
							onClick={() => {
								insert();
							}}
						>
							<HugeiconsIcon icon={PlusIcon} /> Add
						</Button>
					</CardAction>
				</CardHeader>
				<CardContent
					className={`mt-0 flex flex-col ${field.type === "fieldset" ? "gap-y-2" : "gap-y-4"}`}
				>
					{fieldlist.map((fielditem, index) => {
						return (
							<div key={fielditem.id} className="relative">
								<div
									className={`absolute ${field.type === "fieldset" ? "top-0" : "-top-1"} right-0 flex items-center`}
								>
									<Button
										disabled={index === 0}
										size="icon"
										variant="ghost"
										type="button"
										className={`${field.type === "fieldset" ? "size-9" : "size-6"}`}
										onClick={() => {
											reorder({
												from: index,
												to: index - 1,
											});
										}}
									>
										<HugeiconsIcon icon={ArrowUpIcon}
											className={`${field.type === "fieldset" ? "" : "size-4"}`}
										/>
									</Button>

									<Button
										disabled={index === fieldlist.length - 1}
										size="icon"
										variant="ghost"
										type="button"
										className={`${field.type === "fieldset" ? "size-9" : "size-6"}`}
										onClick={() => {
											reorder({
												from: index,
												to: index + 1,
											});
										}}
									>
										<HugeiconsIcon icon={ArrowDownIcon}
											className={`${field.type === "fieldset" ? "" : "size-4"}`}
										/>
									</Button>
									<Button
										size="icon"
										variant="destructive"
										type="button"
										className={`bg-rose-600/10 shadow-none ${field.type === "fieldset" ? "size-9" : "size-6"} hover:bg-rose-600/15`}
										onClick={() => {
											remove(index);
										}}
									>
										<HugeiconsIcon icon={TrashIcon}
											className={`${field.type === "fieldset" ? "" : "size-4"} text-rose-600`}
										/>
									</Button>
								</div>
								<Field
									form={form}
									errors={errors}
									// @ts-ignore
									field={{ ...field, defaultValue: fielditem?.value }}
									name={`${name}[${index}]`}
								/>
							</div>
						);
					})}
				</CardContent>
			</Card>
		);
	}
});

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
