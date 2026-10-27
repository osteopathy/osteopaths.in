"use client";

import { useEffect, useMemo, useState } from "react";
import type {
	DurationSettings,
	FieldType,
	ResolverContext,
	SelectItem as FormSelectItem,
	TimeSlotSettings,
} from "./config";
import type { DateRange } from "react-day-picker";
import type { FieldPattern } from "./validator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
	Select,
	SelectItem,
	SelectContent as SelectPopup,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { NativeSelect, NativeSelectOption } from "#/components/ui/native-select";
import { cn } from "#/lib/utils";
import {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxContent as ComboboxPopup,
	ComboboxValue,
} from "@/components/ui/combobox";
import { FieldLabel } from "#/components/ui/field";
import { RadioGroup, RadioGroupItem as Radio } from "@/components/ui/radio-group";
import {
	FieldSet as Fieldset,
	FieldLegend as FieldsetLegend,
} from "#/components/ui/field";
import { getValueAtPath, useLazyItems, useLazyDefaultValue } from "./use-resolvable-field";
import { FileUpload, ImageUpload } from "#/components/ui/file-upload";
import { UploadThingUpload } from "#/components/file/UploadThingUpload";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "#/components/ui/input-otp";
import { PhoneInput } from "#/components/reui/phone-input";
import { CalendarIcon, EyeIcon, EyeOffIcon, XCircle } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar } from "#/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "#/components/ui/popover";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";

function parseTimeToMinutes(value: string): number {
	const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
	if (!match) throw new Error(`Invalid time slot "${value}". Expected HH:mm.`);
	return Number(match[1]) * 60 + Number(match[2]);
}

function createTimeItems(settings: TimeSlotSettings = {}): FormSelectItem[] {
	const from = settings.from ?? "06:00";
	const to = settings.to ?? "23:00";
	const interval = settings.interval ?? 30;
	const start = parseTimeToMinutes(from);
	const end = parseTimeToMinutes(to);
	if (!Number.isInteger(interval) || interval <= 0) throw new Error("Time interval must be a positive integer.");
	if (start > end) throw new Error("Time slot start must be before its end.");

	return Array.from({ length: Math.floor((end - start) / interval) + 1 }, (_, index) => {
		const minutes = start + index * interval;
		const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
		const minute = String(minutes % 60).padStart(2, "0");
		const value = `${hour}:${minute}`;
		return { label: value, value };
	});
}

function createDurationItems(settings: DurationSettings = {}): FormSelectItem[] {
	const min = settings.min ?? 0;
	const max = settings.max ?? 60;
	const interval = settings.interval ?? 15;
	if (!Number.isInteger(min) || !Number.isInteger(max) || !Number.isInteger(interval) || interval <= 0 || min > max) {
		throw new Error("Duration range must use valid integer min, max, and interval values.");
	}

	return Array.from({ length: Math.floor((max - min) / interval) + 1 }, (_, index) => {
		const value = String(min + index * interval);
		return { label: `${value} minutes`, value };
	});
}

function getResolverContext(field: { name: string; dependsOn?: string[] }, formValues?: Record<string, unknown>): ResolverContext {
	const values = formValues ?? {};
	return {
		name: field.name,
		values,
		getValue: (path: string) => getValueAtPath(values, path),
	};
}

function getItemsReloadKey(dependsOn: string[] | undefined, formValues?: Record<string, unknown>) {
	if (!dependsOn || dependsOn.length === 0) {
		return "";
	}

	const values = formValues ?? {};
	return JSON.stringify(dependsOn.map((path) => getValueAtPath(values, path)));
}

function isDateRangeValue(value: unknown): value is DateRange {
	return Boolean(value) && typeof value === "object" && !Array.isArray(value) && ("from" in value || "to" in value);
}

function formatDateRangeValue(value: DateRange) {
	if (value.from && value.to) {
		return `${value.from.toLocaleDateString()} - ${value.to.toLocaleDateString()}`;
	}
	return value.from?.toLocaleDateString() ?? value.to?.toLocaleDateString() ?? "Select date range";
}

function formatDateInputValue(date: Date) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${year}-${month}-${day}`;
}

function DateRangeFieldInput({
	value,
	onValueChange,
}: {
	value: unknown;
	onValueChange: (value: DateRange | undefined) => void;
}) {
	const selectedRange = isDateRangeValue(value) ? value : {};
	const hasValue = Boolean(selectedRange.from || selectedRange.to);

	return (
		<Popover>
			<PopoverTrigger render={<Button type="button" variant="outline" className="justify-start font-normal" />}>
				{hasValue ? <HugeiconsIcon icon={XCircle} /> : <HugeiconsIcon icon={CalendarIcon} />}
				{formatDateRangeValue(selectedRange)}
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="start">
				<Calendar
					mode="range"
					selected={selectedRange}
					onSelect={(range) => onValueChange(range)}
				/>
			</PopoverContent>
		</Popover>
	);
}

function normalizeSelectableText(value: unknown) {
	return String(value ?? "")
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

function findClosestSelectableValue(
	items: Array<{ label?: string; value?: string }> | undefined,
	currentValue: unknown,
) {
	const normalizedCurrentValue = normalizeSelectableText(currentValue);
	if (!normalizedCurrentValue || !items || items.length === 0) {
		return undefined;
	}

	for (const item of items) {
		if (String(item.value ?? "") === String(currentValue ?? "")) {
			return undefined;
		}
	}

	const exactNormalizedMatch = items.find((item) => {
		const candidates = [item.label, item.value].map(normalizeSelectableText);
		return candidates.includes(normalizedCurrentValue);
	});
	if (exactNormalizedMatch?.value) {
		return exactNormalizedMatch.value;
	}

	const inclusiveMatch = items.find((item) => {
		const candidates = [item.label, item.value].map(normalizeSelectableText);
		return candidates.some(
			(candidate) =>
				candidate === normalizedCurrentValue ||
				candidate.includes(normalizedCurrentValue) ||
				normalizedCurrentValue.includes(candidate),
		);
	});

	return inclusiveMatch?.value;
}

function ResolvableSelect({ field, value, onValueChange, formValues }: any) {
	const resolverContext = getResolverContext(field, formValues);
	const reloadKey = getItemsReloadKey(field.dependsOn, formValues);
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items, resolverContext, reloadKey);

	useEffect(() => {
		if (field.multiple || isLoadingItems || itemsError) {
			return;
		}

		const nextValue = findClosestSelectableValue(items as Array<{ label?: string; value?: string }> | undefined, value);
		if (nextValue && nextValue !== value) {
			onValueChange(nextValue);
		}
	}, [field.multiple, isLoadingItems, itemsError, items, value, onValueChange]);

	if (isLoadingItems) {
		return <Skeleton className="h-12 w-full" aria-label="Loading options" />;
	}

	if (itemsError) {
		return <div className="text-sm text-destructive">Failed to load items.</div>;
	}

	if (field.loading) {
		return <Skeleton className="h-12 w-full" aria-label="Loading options" />;
	}

	if (field.multiple)
		return (
			<Select
				multiple={field.multiple}
				items={items || []}
				value={value}
				onValueChange={onValueChange}
			>
				<SelectTrigger disabled={field.disabled}>
					<SelectValue />
				</SelectTrigger>
				<SelectPopup>
					{items?.map(({ label, value, disabled }: any) => (
						<SelectItem key={label} value={value} disabled={disabled}>
							{label}
						</SelectItem>
					))}
				</SelectPopup>
			</Select>
		);
	return (
		<Select
			value={value}
			onValueChange={onValueChange}
			items={items || []}
			defaultValue={typeof field?.defaultValue === "function" ? undefined : field?.defaultValue}
		>
			<SelectTrigger disabled={field.disabled}>
				<SelectValue />
			</SelectTrigger>
			<SelectPopup>
				{items?.map(({ label, value, disabled }: any) => (
					<SelectItem key={label} value={value} disabled={disabled}>
						{label}
					</SelectItem>
				))}
			</SelectPopup>
		</Select>
	);
}

function ResolvableNativeSelect({ field, value, onValueChange, onBlur, formValues }: any) {
	const resolverContext = getResolverContext(field, formValues);
	const reloadKey = getItemsReloadKey(field.dependsOn, formValues);
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items, resolverContext, reloadKey);

	useEffect(() => {
		if (isLoadingItems || itemsError) {
			return;
		}

		const nextValue = findClosestSelectableValue(items as Array<{ label?: string; value?: string }> | undefined, value);
		if (nextValue && nextValue !== value) {
			onValueChange(nextValue);
		}
	}, [isLoadingItems, itemsError, items, value, onValueChange]);

	if (isLoadingItems || field.loading) {
		return <Skeleton className="h-12 w-full" aria-label="Loading options" />;
	}

	if (itemsError) {
		return <div className="text-sm text-destructive">Failed to load items.</div>;
	}

	const selectedValue = value == null ? "" : String(value);

	return (
		<NativeSelect
			id={field.id}
			name={field.name}
			className={cn("w-full", field.className)}
			value={selectedValue}
			disabled={field.disabled}
			onChange={(event) => onValueChange(event.currentTarget.value || undefined)}
			onBlur={onBlur}
			aria-describedby={field["aria-describedby"]}
		>
			{(!selectedValue || !field.required) && !items?.some((item: FormSelectItem) => item.value === "" || item.value === "none") ? (
				<NativeSelectOption value="" disabled={Boolean(field.required)}>
					{field.placeholder ?? "Select an option"}
				</NativeSelectOption>
			) : null}
			{items?.map(({ label, value, disabled }: FormSelectItem) => (
				<NativeSelectOption key={value} value={value} disabled={disabled}>
					{label}
				</NativeSelectOption>
			))}
		</NativeSelect>
	);
}

function ResolvableRadioGroup({ field, value, onValueChange, onBlur, formValues }: any) {
	const resolverContext = getResolverContext(field, formValues);
	const reloadKey = getItemsReloadKey(field.dependsOn, formValues);
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items, resolverContext, reloadKey);

	if (isLoadingItems) {
		return <div className="text-sm text-muted-foreground flex items-center gap-2">Loading...</div>;
	}

	if (itemsError) {
		return <div className="text-sm text-destructive">Failed to load items.</div>;
	}

	return (
		<Fieldset name={field.name} className="gap-4">
			<FieldsetLegend className="text-sm font-medium">
				{field.label}
			</FieldsetLegend>
			<RadioGroup value={value} onValueChange={onValueChange} onBlur={onBlur}>
				{items?.map(({ label, value }: any) => (
					<FieldLabel key={label}>
						<Radio value={value} /> {label}
					</FieldLabel>
				))}
			</RadioGroup>
		</Fieldset>
	);
}

function ResolvableCheckboxGroup({ field, value, onValueChange, onBlur, formValues }: any) {
	const resolverContext = getResolverContext(field, formValues);
	const reloadKey = getItemsReloadKey(field.dependsOn, formValues);
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items, resolverContext, reloadKey);
	const selectedValues = Array.isArray(value) ? value : [];

	if (isLoadingItems) {
		return <div className="text-sm text-muted-foreground flex items-center gap-2">Loading...</div>;
	}

	if (itemsError) {
		return <div className="text-sm text-destructive">Failed to load items.</div>;
	}

	function toggleValue(itemValue: string, checked: boolean) {
		if (checked) {
			onValueChange(
				selectedValues.includes(itemValue)
					? selectedValues
					: [...selectedValues, itemValue],
			);
			return;
		}

		onValueChange(selectedValues.filter((valueItem: string) => valueItem !== itemValue));
	}

	return (
		<Fieldset name={field.name} className="gap-4">
			<FieldsetLegend className="text-sm font-medium">{field.label}</FieldsetLegend>
			<div className="flex flex-col gap-2">
				{items?.map(({ label, value: itemValue }: any) => (
					<FieldLabel key={itemValue} className="flex items-center gap-2 text-sm">
						<Checkbox
							checked={selectedValues.includes(itemValue)}
							onCheckedChange={(checked) => toggleValue(itemValue, checked === true)}
							onBlur={onBlur}
						/>
						{label}
					</FieldLabel>
				))}
			</div>
		</Fieldset>
	);
}

function ResolvableCombobox({ field, value, onValueChange, formValues }: any) {
	const resolverContext = getResolverContext(field, formValues);
	const reloadKey = getItemsReloadKey(field.dependsOn, formValues);
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items, resolverContext, reloadKey);
	const resolvedItems = items || [];
	const getItemValue = (item: any) => String(item?.value ?? "");
	const getSelectedItem = (selectedValue: unknown) => {
		return resolvedItems.find((item: any) => getItemValue(item) === String(selectedValue ?? ""));
	};

	if (isLoadingItems) {
		return <div className="text-sm text-muted-foreground flex items-center gap-2">Loading items...</div>;
	}

	if (itemsError) {
		return <div className="text-sm text-destructive">Failed to load items.</div>;
	}

	if (field.multiple) {
		const selectedItems = (Array.isArray(value) ? value : [])
			.map((selectedValue) => getSelectedItem(selectedValue))
			.filter(Boolean);

		return (
			<Combobox
				items={resolvedItems}
				multiple={field.multiple}
				name={field.name}
				required={Boolean(field.required)}
				value={selectedItems}
				onValueChange={(nextValue: any[]) => {
					onValueChange((Array.isArray(nextValue) ? nextValue : []).map((item) => item.value));
				}}
			>
				<ComboboxChips>
					<ComboboxValue>
						{(value: { label: string; value: string }[]) => {
							return (
								<>
									{(Array.isArray(value) ? value : []).map((item) => (
										<ComboboxChip key={item.label} aria-label={item.label}>
											{item.label}
										</ComboboxChip>
									))}
									<ComboboxInput
										placeholder={
											value?.length > 0 ? undefined : "Select items…"
										}
									/>
								</>
							);
						}}
					</ComboboxValue>
				</ComboboxChips>
				<ComboboxPopup>
					<ComboboxEmpty>No items found.</ComboboxEmpty>
					<ComboboxList>
						{resolvedItems.map((item: any) => (
							<ComboboxItem key={item.value} value={item}>
								{item.label}
							</ComboboxItem>
						))}
					</ComboboxList>
				</ComboboxPopup>
			</Combobox>
		);
	}

	const selectedItem = getSelectedItem(value) ?? null;
	return (
		<Combobox
			items={resolvedItems}
			required={Boolean(field.required)}
			value={selectedItem}
			onValueChange={(nextValue: any) => onValueChange(nextValue?.value)}
		>
			<ComboboxInput
				placeholder="Select an item..."
				aria-label="Select an item"
			/>
			<ComboboxPopup>
				<ComboboxEmpty>No results found.</ComboboxEmpty>
				<ComboboxList>
					{resolvedItems.map((item: any) => (
						<ComboboxItem key={item.value} value={item}>
							{item.label}
						</ComboboxItem>
					))}
				</ComboboxList>
			</ComboboxPopup>
		</Combobox>
	);
}

function resolveLengthConstraint(
	constraint?: number | { value: number },
) {
	return typeof constraint === "number" ? constraint : constraint?.value;
}

function resolveInputPattern(pattern?: FieldPattern) {
	if (!pattern) {
		return "[0-9]*";
	}

	if (pattern instanceof RegExp) {
		return pattern.source;
	}

	return pattern.value.source;
}

type RenderableTextField = Extract<FieldType, { type: "text" }> & {
	id?: string;
	name: string;
	"aria-invalid"?: boolean;
	"aria-describedby"?: string;
};

function TextFieldInput({
	field,
	value,
	onValueChange,
	onBlur,
}: {
	field: RenderableTextField;
	value: string;
	onValueChange: (value: string) => void;
	onBlur: React.FocusEventHandler<HTMLElement>;
}) {
	const [showPassword, setShowPassword] = useState(false);
	const variant = field.variant ?? "default";
	const commonProps = {
		id: field.id,
		name: field.name,
		disabled: field.disabled,
		required: Boolean(field.required),
		placeholder: field.placeholder,
		className: field.className,
		"aria-invalid": field["aria-invalid"],
		"aria-describedby": field["aria-describedby"],
		onBlur,
	};

	if (variant === "password" && field.showPasswordToggle !== false) {
		return (
			<InputGroup data-disabled={field.disabled || undefined}>
				<InputGroupInput
					{...commonProps}
					type={showPassword ? "text" : "password"}
					autoComplete={field.autoComplete ?? "current-password"}
					value={value}
					onChange={(event) => onValueChange(event.currentTarget.value)}
				/>
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						aria-label={showPassword ? "Hide password" : "Show password"}
						aria-pressed={showPassword}
						disabled={field.disabled}
						onClick={() => setShowPassword((current) => !current)}
						size="icon-sm"
						className="size-11"
					>
						<HugeiconsIcon
							icon={showPassword ? EyeOffIcon : EyeIcon}
							strokeWidth={2}
						/>
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
		);
	}

	if (variant === "otp") {
		const otpLength = resolveLengthConstraint(field.maxLength) ?? 6;

		return (
			<InputOTP
				{...commonProps}
				maxLength={otpLength}
				minLength={resolveLengthConstraint(field.minLength)}
				value={value}
				onChange={onValueChange}
				inputMode="numeric"
				autoComplete="one-time-code"
				pattern={resolveInputPattern(field.pattern)}
			>
				<InputOTPGroup aria-invalid={field["aria-invalid"]}>
					{Array.from({ length: otpLength }, (_, index) => (
						<InputOTPSlot key={index} index={index} />
					))}
				</InputOTPGroup>
			</InputOTP>
		);
	}

	if (variant === "phone") {
		return (
			<PhoneInput
				{...commonProps}
				value={value}
				onChange={(nextValue) => onValueChange(nextValue ?? "")}
				defaultCountry={field.defaultCountry}
				placeholder={field.placeholder}
			/>
		);
	}

	const inputType = variant === "email" ? "email" : "text";
	return (
		<Input
			{...commonProps}
			type={inputType}
			inputMode={
				field.inputMode ??
				(variant === "email" ? "email" : undefined)
			}
			autoComplete={
				field.autoComplete ??
				(variant === "email" ? "email" : undefined)
			}
			value={value}
			onChange={(event) => onValueChange(event.currentTarget.value)}
		/>
	);
}

export function FieldType({
	value, onValueChange, onBlur, formValues,
	...field
}: FieldType & {
	id?: string;
	// name is unique key path for a specific field inside a form (e.g. user.email, user.profile.firstName)
	// name is part of FormData, so it should be unique across the entire form
	name: string;
	"aria-describedby"?: string;
	"aria-invalid"?: boolean;
	className?: string;
	value: any;
		formValues?: Record<string, unknown>;
	onBlur: React.FocusEventHandler<HTMLElement>;
	onValueChange: any;
}) {
	const { isLoadingDefault } = useLazyDefaultValue(field.defaultValue, value, onValueChange);
	const timeItems = useMemo(
		() => field.type === "time" && field.variant !== "input"
			? createTimeItems(field.slots)
			: undefined,
		[field.type, field.variant, field.type === "time" ? field.slots?.from : undefined, field.type === "time" ? field.slots?.to : undefined, field.type === "time" ? field.slots?.interval : undefined],
	);

	if (isLoadingDefault) {
		return <div className="text-sm text-muted-foreground flex items-center gap-2">Loading default value...</div>;
	}

	const normalizedTextValue = typeof value === "string" ? value : value == null ? "" : String(value);
	const normalizedNumberValue =
		typeof value === "number" && !Number.isNaN(value) ? value : 0;
	const normalizedBooleanValue = Boolean(value);
	const normalizedSliderValue =
		typeof value === "number" && !Number.isNaN(value)
			? value
			: Array.isArray(value) && typeof value[0] === "number"
				? value[0]
				: 0;
	const normalizedDateValue =
		value instanceof Date
			? value
			: typeof value === "string" || typeof value === "number"
				? new Date(value)
				: null;
	const dateInputValue =
		normalizedDateValue && !Number.isNaN(normalizedDateValue.getTime())
			? formatDateInputValue(normalizedDateValue)
			: "";

	switch (field.type) {
		case "hidden":
			return <input id={field.id} name={field.name} type="hidden" value={normalizedTextValue} onChange={(event) => onValueChange(event.currentTarget.value)} />;
		case "text":
			return (
				<TextFieldInput
					field={field}
					value={normalizedTextValue}
					onValueChange={onValueChange}
					onBlur={onBlur}
				/>);
		case "number":
			return (
				<Input
					id={field.id}
					type="number"
					name={field.name}
					className={field.className}
					placeholder={field?.placeholder}
					value={normalizedNumberValue}
					onChange={(e) => {
						const nextValue = e.currentTarget.valueAsNumber;
						onValueChange(Number.isNaN(nextValue) ? undefined : nextValue);
					}}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "textarea":
			return (
				<Textarea
					id={field.id}
					name={field.name}
					className={field.className}
					placeholder={field?.placeholder}
					value={normalizedTextValue}
					onChange={(e) => onValueChange(e.currentTarget.value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "switch":
			return (
				<Switch
					id={field.id}
					name={field.name}
					checked={normalizedBooleanValue}
					disabled={field.disabled}
					onCheckedChange={(value) => onValueChange(value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "checkbox":
			return (
				<Checkbox
					id={field.id}
					name={field.name}
					checked={normalizedBooleanValue}
					disabled={field.disabled}
					onCheckedChange={(value) => onValueChange(value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "file":
			if (field?.native) {
				return (
				<Input
					id={field.id}
					name={field.name}
					className={field.className}
						type="file"
						value={value}
					accept={field.accept}
						onChange={(e) => {
							if (field?.multiple) {
								onValueChange(Array.from(e.currentTarget.files || []));
								return;
							}

							onValueChange(e.currentTarget.files?.[0]);
						}}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
						multiple={field?.multiple}
					/>
				);
			} else if (field?.image) {
				return <ImageUpload
					maxSize={field.maxSize}
					className={field.className}
					onFileChange={(file) => {
						onValueChange(file?.file instanceof File ? file.file : undefined);
					}}
					defaultValue={value}
				/>
			}
			return (
				<FileUpload
					accept={field.accept || "*"}
					maxFiles={field.maxFiles}
					maxSize={field.maxSize}
					multiple={field.multiple}
					simulateUpload={field.simulateUpload}
					className={field.className}
					defaultValue={value}
					onFilesChange={(files) => {
						if (field?.multiple) {
							onValueChange(files.map((f) => f.file).filter((f): f is File => f instanceof File));
							return;
						}

						onValueChange(files[0]?.file instanceof File ? files[0].file : undefined);
					}}
				/>
			);
		case "slider":
			return (
				<Slider
					id={field.id}
					name={field.name}
					value={[normalizedSliderValue]}
					onBlur={onBlur}
					onValueChange={(nextValue) => {
						const resolvedValue = Array.isArray(nextValue)
							? nextValue[0]
							: nextValue;
						onValueChange(resolvedValue ?? undefined);
					}}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "date-range":
			return (
				<DateRangeFieldInput
					value={value}
					onValueChange={onValueChange}
				/>
			);
		case "date":
			return (
				<Input
					id={field.id}
					type="date"
					name={field.name}
					className={field.className}
					placeholder={field?.placeholder}
					value={dateInputValue}
					onChange={(e) => onValueChange(e.currentTarget.valueAsDate ?? undefined)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "calendar-date":
			return (
				<Input
					id={field.id}
					type="date"
					name={field.name}
					className={field.className}
					min={field.min}
					max={field.max}
					value={normalizedTextValue}
					onChange={(e) => onValueChange(e.currentTarget.value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "time":
			if (field.variant !== "input") {
				const items = timeItems ?? [];
				return (
					<Select value={normalizedTextValue} onValueChange={onValueChange} items={items}>
						<SelectTrigger disabled={field.disabled}>
							<SelectValue />
						</SelectTrigger>
						<SelectPopup>
							{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
						</SelectPopup>
					</Select>
				);
			}
			return (
				<Input
					id={field.id}
					type="time"
					name={field.name}
					className={field.className}
					placeholder={field?.placeholder}
					value={normalizedTextValue}
					onChange={(e) => onValueChange(e.currentTarget.value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "duration":
			if (field.variant !== "numeric-input") {
				const items = createDurationItems({ min: field.min, max: field.max, interval: field.interval });
				return (
					<Select value={String(value ?? "")} onValueChange={onValueChange} items={items}>
						<SelectTrigger disabled={field.disabled}>
							<SelectValue />
						</SelectTrigger>
						<SelectPopup>
							{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
						</SelectPopup>
					</Select>
				);
			}
			return (
				<Input
					id={field.id}
					type="number"
					min={0}
					step={1}
					name={field.name}
					className={field.className}
					placeholder={field?.placeholder}
					value={normalizedNumberValue}
					onChange={(e) => {
						const nextValue = e.currentTarget.valueAsNumber;
						onValueChange(Number.isNaN(nextValue) ? undefined : nextValue);
					}}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "select":
			return <ResolvableSelect field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} formValues={formValues} />;
		case "native-select":
			return <ResolvableNativeSelect field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} formValues={formValues} />;
		case "checkbox-group":
			return <ResolvableCheckboxGroup field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} formValues={formValues} />;
		case "radio-group":
			return <ResolvableRadioGroup field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} formValues={formValues} />;
		case "combobox":
			return <ResolvableCombobox field={field} value={value} onValueChange={onValueChange} formValues={formValues} />;
		case "uploadthing-image":
			return (
				<UploadThingUpload
					value={typeof value === "string" ? value : undefined}
					onValueChange={(nextValue) => onValueChange(typeof nextValue === "string" ? nextValue : undefined)}
					endpoint={field.endpoint ?? "photo"}
					accept={field.accept}
					maxFiles={1}
					multiple={false}
					kind="image"
					label={field.label}
					maxSize={field.maxSize}
				/>
			);
		case "uploadthing-video":
			return (
				<UploadThingUpload
					value={typeof value === "string" ? value : undefined}
					onValueChange={(nextValue) => onValueChange(typeof nextValue === "string" ? nextValue : undefined)}
					endpoint={field.endpoint ?? "testimonialVideo"}
					accept={field.accept}
					maxFiles={1}
					multiple={false}
					kind="video"
					label={field.label}
				/>
			);
		case "uploadthing-file":
			return (
				<UploadThingUpload
					value={typeof value === "string" ? value : undefined}
					onValueChange={(nextValue) => onValueChange(typeof nextValue === "string" ? nextValue : undefined)}
					label={field.label}
					accept={field.accept}
					maxFiles={field.maxFiles ?? 1}
					multiple={false}
					kind="file"
					endpoint={field.endpoint ?? "licenseDocuments"}
				/>
			);
		case "uploadthing-files":
			return (
				<UploadThingUpload
					value={Array.isArray(value) ? value : []}
					onValueChange={(nextValue) => onValueChange(Array.isArray(nextValue) ? nextValue : [])}
					label={field.label}
					accept={field.accept}
					maxFiles={field.maxFiles}
					multiple={field.multiple ?? true}
					kind="file"
					endpoint={field.endpoint ?? "licenseDocuments"}
				/>
			);
	}
}
