"use client";

import type { FieldType } from "./config";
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
import { useLazyItems, useLazyDefaultValue } from "./use-resolvable-field";

function ResolvableSelect({ field, value, onValueChange, onBlur }: any) {
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items);

	if (isLoadingItems) {
		return <div className="text-sm text-muted-foreground flex items-center gap-2">Loading items...</div>;
	}

	if (itemsError) {
		return <div className="text-sm text-destructive">Failed to load items.</div>;
	}

	if (field.multiple)
		return (
			<Select
				multiple={field.multiple}
				items={items || []}
				value={value}
				onValueChange={onValueChange}
			>
				<SelectTrigger>
					<SelectValue />
				</SelectTrigger>
				<SelectPopup>
					{items?.map(({ label, value }: any) => (
						<SelectItem key={label} value={value}>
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
			<SelectTrigger>
				<SelectValue />
			</SelectTrigger>
			<SelectPopup>
				{items?.map(({ label, value }: any) => (
					<SelectItem key={label} value={value}>
						{label}
					</SelectItem>
				))}
			</SelectPopup>
		</Select>
	);
}

function ResolvableRadioGroup({ field, value, onValueChange, onBlur }: any) {
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items);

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

function ResolvableCheckboxGroup({ field, value, onValueChange, onBlur }: any) {
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items);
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

function ResolvableCombobox({ field, value, onValueChange }: any) {
	const { items, isLoadingItems, itemsError } = useLazyItems(field.items);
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

// export function TextPasswordVariant({
// 	...field
// }: FieldType & {
// 	id?: string;
// 	// name is unique key path for a specific field inside a form (e.g. user.email, user.profile.firstName)
// 	// name is part of FormData, so it should be unique across the entire form
// 	name: string;
// 	"aria-describedby"?: string;
// 	className?: string;
// }) {
// 	const [showPassword, setShowPassword] = useState(false);

// 	return (
// 		<InputGroup>
// 			<InputGroupInput
// 				aria-label="Password with toggle visibility"
// 				placeholder={
// 					typeof field?.placeholder === "string"
// 						? field.placeholder
// 						: "Enter your password"
// 				}
// 				type={showPassword ? "text" : "password"}
// 				id={field.id}
// 				name={field.name}
// 				className={field.className}
// 				defaultValue={
// 					typeof field?.defaultValue === "string"
// 						? field.defaultValue
// 						: undefined
// 				}
// 				aria-describedby={field["aria-describedby"]}
// 			/>
// 			<InputGroupAddon align="inline-end">
// 				<Tooltip>
// 					<TooltipTrigger
// 						render={
// 							<Button
// 								aria-label={showPassword ? "Hide password" : "Show password"}
// 								onClick={() => setShowPassword(!showPassword)}
// 								size="icon-xs"
// 								variant="ghost"
// 							/>
// 						}
// 					>
// 						{showPassword ? <EyeOffIcon /> : <EyeIcon />}
// 					</TooltipTrigger>
// 					<TooltipContent>
// 						{showPassword ? "Hide password" : "Show password"}
// 					</TooltipContent>
// 				</Tooltip>
// 			</InputGroupAddon>
// 		</InputGroup>
// 	);
// }

export function FieldType({
	value, onValueChange, onBlur,
	...field
}: FieldType & {
	id?: string;
	// name is unique key path for a specific field inside a form (e.g. user.email, user.profile.firstName)
	// name is part of FormData, so it should be unique across the entire form
	name: string;
	"aria-describedby"?: string;
	className?: string;
	value: any;
	onBlur: React.FocusEventHandler<HTMLElement>;
	onValueChange: any;
}) {
	const { isLoadingDefault } = useLazyDefaultValue(field.defaultValue, value, onValueChange);

	if (isLoadingDefault) {
		return <div className="text-sm text-muted-foreground flex items-center gap-2">Loading default value...</div>;
	}

	const normalizedTextValue = typeof value === "string" ? value : value == null ? "" : String(value);
	const normalizedNumberValue =
		typeof value === "number" && !Number.isNaN(value) ? value : "";
	const normalizedBooleanValue = Boolean(value);
	const normalizedArrayValue = Array.isArray(value) ? value : [];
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
			? normalizedDateValue.toISOString().split("T")[0]
			: "";

	switch (field.type) {
		case "text":
			return (
				<Input
					id={field.id}
					type="text"
					name={field.name}
					className={field.className}
					placeholder={field?.placeholder}
					value={normalizedTextValue}
					onChange={(e) => onValueChange(e.currentTarget.value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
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
					onCheckedChange={(value) => onValueChange(value)}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
				/>
			);
		case "file":
			return (
				<Input
					id={field.id}
					name={field.name}
					className={field.className}
					type="file"
					accept={field.accept}
					onChange={(e) => onValueChange(e.currentTarget.files?.[0])}
					onBlur={onBlur}
					aria-describedby={field["aria-describedby"]}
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
		case "select":
			return <ResolvableSelect field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} />;
		case "checkbox-group":
			return <ResolvableCheckboxGroup field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} />;
		case "radio-group":
			return <ResolvableRadioGroup field={field} value={value} onValueChange={onValueChange} onBlur={onBlur} />;
		case "combobox":
			return <ResolvableCombobox field={field} value={value} onValueChange={onValueChange} />;
	}
}
