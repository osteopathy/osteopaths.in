import type { Column } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/features";
import type { DataTableColumnMeta } from "@/components/data-table/types";
import { CalendarIcon, Check, AddCircleIcon as PlusCircle, XCircle } from "@hugeicons/core-free-icons";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import type { Option } from "@/components/data-table/types";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { formatDate } from "../utils";
import { HugeiconsIcon } from "@hugeicons/react";

type DateSelection = Date[] | DateRange;

function getIsDateRange(value: DateSelection): value is DateRange {
	return value && typeof value === "object" && !Array.isArray(value);
}

function parseAsDate(timestamp: number | string | undefined): Date | undefined {
	if (!timestamp) return undefined;
	const numericTimestamp =
		typeof timestamp === "string" ? Number(timestamp) : timestamp;
	const date = new Date(numericTimestamp);
	return !Number.isNaN(date.getTime()) ? date : undefined;
}

function parseColumnFilterValue(value: unknown) {
	if (value === null || value === undefined) {
		return [];
	}

	if (Array.isArray(value)) {
		return value.map((item) => {
			if (typeof item === "number" || typeof item === "string") {
				return item;
			}
			return undefined;
		});
	}

	if (typeof value === "string" || typeof value === "number") {
		return [value];
	}

	return [];
}

interface DataTableDateFilterProps<TData extends object> {
	column: Column<DataTableFeatures, TData, unknown>;
	title?: string;
	multiple?: boolean;
}

export function DateFilter<TData extends object>({
	column,
	title,
	multiple,
}: DataTableDateFilterProps<TData>) {
	const columnFilterValue = column.getFilterValue();

	const selectedDates = React.useMemo<DateSelection>(() => {
		if (!columnFilterValue) {
			return multiple ? { from: undefined, to: undefined } : [];
		}

		if (multiple) {
			const timestamps = parseColumnFilterValue(columnFilterValue);
			return {
				from: parseAsDate(timestamps[0]),
				to: parseAsDate(timestamps[1]),
			};
		}

		const timestamps = parseColumnFilterValue(columnFilterValue);
		const date = parseAsDate(timestamps[0]);
		return date ? [date] : [];
	}, [columnFilterValue, multiple]);

	const onSelect = React.useCallback(
		(date: Date | DateRange | undefined) => {
			if (!date) {
				column.setFilterValue(undefined);
				return;
			}

			if (multiple && !("getTime" in date)) {
				const from = date.from?.getTime();
				const to = date.to?.getTime();
				column.setFilterValue(from || to ? [from, to] : undefined);
			} else if (!multiple && "getTime" in date) {
				column.setFilterValue(date.getTime());
			}
		},
		[column, multiple]
	);

	const onReset = React.useCallback(
		(event: React.MouseEvent) => {
			event.stopPropagation();
			column.setFilterValue(undefined);
		},
		[column]
	);

	const hasValue = React.useMemo(() => {
		if (multiple) {
			if (!getIsDateRange(selectedDates)) return false;
			return selectedDates.from || selectedDates.to;
		}
		if (!Array.isArray(selectedDates)) return false;
		return selectedDates.length > 0;
	}, [multiple, selectedDates]);

	const formatDateRange = React.useCallback((range: DateRange) => {
		if (!range.from && !range.to) return "";
		if (range.from && range.to) {
			return `${formatDate(range.from)} - ${formatDate(range.to)}`;
		}
		return formatDate(range.from ?? range.to);
	}, []);

	const label = React.useMemo(() => {
		if (multiple) {
			if (!getIsDateRange(selectedDates)) return null;

			const hasSelectedDates = selectedDates.from || selectedDates.to;
			const dateText = hasSelectedDates
				? formatDateRange(selectedDates)
				: "Select date range";

			return (
				<span className="flex items-center gap-2">
					<span>{title}</span>
					{hasSelectedDates && (
						<>
							<Separator
								orientation="vertical"
								className="mx-0.5 data-[orientation=vertical]:h-4"
							/>
							<span>{dateText}</span>
						</>
					)}
				</span>
			);
		}

		if (getIsDateRange(selectedDates)) return null;

		const hasSelectedDate = selectedDates.length > 0;
		const dateText = hasSelectedDate
			? formatDate(selectedDates[0])
			: "Select date";

		return (
			<span className="flex items-center gap-2">
				<span>{title}</span>
				{hasSelectedDate && (
					<>
						<Separator
							orientation="vertical"
							className="mx-0.5 data-[orientation=vertical]:h-4"
						/>
						<span>{dateText}</span>
					</>
				)}
			</span>
		);
	}, [selectedDates, multiple, formatDateRange, title]);

	return (
		<Popover>
			<PopoverTrigger render={<Button variant="outline" size="sm" className="border-dashed" />}>
				{hasValue ? (
					<div
						role="button"
						aria-label={`Clear ${title} filter`}
						tabIndex={0}
						onClick={onReset}
						className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
					>
						<HugeiconsIcon icon={XCircle} />
					</div>
				) : (
					<HugeiconsIcon icon={CalendarIcon} />
				)}
				{label}
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="start">
				{multiple ? (
					<Calendar
						initialFocus
						mode="range"
						selected={
							getIsDateRange(selectedDates)
								? selectedDates
								: { from: undefined, to: undefined }
						}
						onSelect={onSelect}
					/>
				) : (
					<Calendar
						initialFocus
						mode="single"
						selected={
							!getIsDateRange(selectedDates) ? selectedDates[0] : undefined
						}
						onSelect={onSelect}
					/>
				)}
			</PopoverContent>
		</Popover>
	);
}

interface DataTableFacetedFilterProps<TData extends object, TValue> {
	column?: Column<DataTableFeatures, TData, TValue>;
	title?: string;
	options: Option[] | (() => Option[]);
	multiple?: boolean;
}

export function FacetedFilter<TData extends object, TValue>({
	column,
	title,
	options,
	multiple,
}: DataTableFacetedFilterProps<TData, TValue>) {
	const [open, setOpen] = React.useState(false);

	const columnFilterValue = column?.getFilterValue();
	const selectedValues = new Set(
		Array.isArray(columnFilterValue) ? columnFilterValue : []
	);

	const onItemSelect = React.useCallback(
		(option: Option, isSelected: boolean) => {
			if (!column) return;

			if (multiple) {
				const newSelectedValues = new Set(selectedValues);
				if (isSelected) {
					newSelectedValues.delete(option.value);
				} else {
					newSelectedValues.add(option.value);
				}
				const filterValues = Array.from(newSelectedValues);
				column.setFilterValue(filterValues.length ? filterValues : undefined);
			} else {
				column.setFilterValue(isSelected ? undefined : [option.value]);
				setOpen(false);
			}
		},
		[column, multiple, selectedValues]
	);

	const onReset = React.useCallback(
		(event?: React.MouseEvent) => {
			event?.stopPropagation();
			column?.setFilterValue(undefined);
		},
		[column]
	);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger render={<Button variant="outline" size="sm" className="border-dashed" />}>
				{selectedValues?.size > 0 ? (
					<div
						role="button"
						aria-label={`Clear ${title} filter`}
						tabIndex={0}
						onClick={onReset}
						className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
					>
						<HugeiconsIcon icon={XCircle} />
					</div>
				) : (
					<HugeiconsIcon icon={PlusCircle} />
				)}
				{title}
				{selectedValues?.size > 0 && (
					<>
						<Separator
							orientation="vertical"
							className="mx-0.5 data-[orientation=vertical]:h-4"
						/>
						<Badge
							variant="secondary"
							className="rounded-sm px-1 font-normal lg:hidden"
						>
							{selectedValues.size}
						</Badge>
						<div className="hidden items-center gap-1 lg:flex">
							{selectedValues.size > 2 ? (
								<Badge
									variant="secondary"
									className="rounded-sm px-1 font-normal"
								>
									{selectedValues.size} selected
								</Badge>
							) : (
								(typeof options === "function"
									? options().filter((option) =>
										selectedValues.has(option.value)
									)
									: options.filter((option) =>
										selectedValues.has(option.value)
									)
								)?.map((option) => (
									<Badge
										variant="secondary"
										key={option.value}
										className="rounded-sm px-1 font-normal"
									>
										{option.label}
									</Badge>
								))
							)}
						</div>
					</>
				)}
			</PopoverTrigger>

			<PopoverContent className="w-50 p-0" align="start">
				<Command>
					<CommandInput placeholder={title} />
					<CommandList className="max-h-full">
						<CommandEmpty>No results found.</CommandEmpty>
						<CommandGroup className="max-h-75 overflow-x-hidden overflow-y-auto">
							{(typeof options === "function" ? options() : options)?.map(
								(option) => {
									const isSelected = selectedValues.has(option.value);

									return (
										<CommandItem
											key={option.value}
											onSelect={() => onItemSelect(option, isSelected)}
										>
											<div
												className={cn(
													"flex size-4 items-center justify-center rounded-sm border border-primary text-primary-foreground",
													isSelected
														? "bg-primary"
														: "opacity-50 [&_svg]:invisible"
												)}
											>
												<HugeiconsIcon icon={Check} />
											</div>
											{option.icon && <option.icon />}
											<span className="truncate">{option.label}</span>
											{option.count && (
												<span className="ml-auto font-mono text-xs">
													{option.count}
												</span>
											)}
										</CommandItem>
									);
								}
							)}
						</CommandGroup>
						{selectedValues.size > 0 && (
							<>
								<CommandSeparator />
								<CommandGroup>
									<CommandItem
										onSelect={() => onReset()}
										className="justify-center text-center"
									>
										Clear filters
									</CommandItem>
								</CommandGroup>
							</>
						)}
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}

interface Range {
	min: number;
	max: number;
}

type RangeValue = [number, number];

function getIsValidRange(value: unknown): value is RangeValue {
	return (
		Array.isArray(value) &&
		value.length === 2 &&
		typeof value[0] === "number" &&
		typeof value[1] === "number"
	);
}

interface DataTableSliderFilterProps<TData extends object> {
	column: Column<DataTableFeatures, TData, unknown>;
	title?: string;
}

export function SliderFilter<TData extends object>({
	column,
	title,
}: DataTableSliderFilterProps<TData>) {
	const id = React.useId();

	const columnFilterValue = getIsValidRange(column.getFilterValue())
		? (column.getFilterValue() as RangeValue)
		: undefined;

	const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
	const defaultRange = meta?.range;
	const unit = meta?.unit;

	const { min, max, step } = React.useMemo<Range & { step: number }>(() => {
		let minValue = 0;
		let maxValue = 100;

		if (defaultRange && getIsValidRange(defaultRange)) {
			[minValue, maxValue] = defaultRange;
		} else {
			const values = column.getFacetedMinMaxValues();
			if (values && Array.isArray(values) && values.length === 2) {
				const [facetMinValue, facetMaxValue] = values;
				if (
					typeof facetMinValue === "number" &&
					typeof facetMaxValue === "number"
				) {
					minValue = facetMinValue;
					maxValue = facetMaxValue;
				}
			}
		}

		const rangeSize = maxValue - minValue;
		const step =
			rangeSize <= 20
				? 1
				: rangeSize <= 100
					? Math.ceil(rangeSize / 20)
					: Math.ceil(rangeSize / 50);

		return { min: minValue, max: maxValue, step };
	}, [column, defaultRange]);

	const range = React.useMemo((): RangeValue => {
		return columnFilterValue ?? [min, max];
	}, [columnFilterValue, min, max]);

	const formatValue = React.useCallback((value: number) => {
		return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
	}, []);

	const onFromInputChange = React.useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			const numValue = Number(event.target.value);
			if (!Number.isNaN(numValue) && numValue >= min && numValue <= range[1]) {
				column.setFilterValue([numValue, range[1]]);
			}
		},
		[column, min, range]
	);

	const onToInputChange = React.useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			const numValue = Number(event.target.value);
			if (!Number.isNaN(numValue) && numValue <= max && numValue >= range[0]) {
				column.setFilterValue([range[0], numValue]);
			}
		},
		[column, max, range]
	);

	const onSliderValueChange = React.useCallback(
		(value: RangeValue) => {
			if (Array.isArray(value) && value.length === 2) {
				column.setFilterValue(value);
			}
		},
		[column]
	);

	const onReset = React.useCallback(
		(event: React.MouseEvent) => {
			if (event.target instanceof HTMLDivElement) {
				event.stopPropagation();
			}
			column.setFilterValue(undefined);
		},
		[column]
	);

	return (
		<Popover>
			<PopoverTrigger render={<Button variant="outline" size="sm" className="border-dashed" />}>
				{columnFilterValue ? (
					<div
						role="button"
						aria-label={`Clear ${title} filter`}
						tabIndex={0}
						className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
						onClick={onReset}
					>
						<HugeiconsIcon icon={XCircle} />
					</div>
				) : (
					<HugeiconsIcon icon={PlusCircle} />
				)}
				<span>{title}</span>
				{columnFilterValue ? (
					<>
						<Separator
							orientation="vertical"
							className="mx-0.5 data-[orientation=vertical]:h-4"
						/>
						{formatValue(columnFilterValue[0])} -{" "}
						{formatValue(columnFilterValue[1])}
						{unit ? ` ${unit}` : ""}
					</>
				) : null}
			</PopoverTrigger>
			<PopoverContent align="start" className="flex w-auto flex-col gap-4">
				<div className="flex flex-col gap-3">
					<p className="leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
						{title}
					</p>
					<div className="flex items-center gap-4">
						<Label htmlFor={`${id}-from`} className="sr-only">
							From
						</Label>
						<div className="relative">
							<Input
								id={`${id}-from`}
								type="number"
								aria-valuemin={min}
								aria-valuemax={max}
								inputMode="numeric"
								pattern="[0-9]*"
								placeholder={min.toString()}
								min={min}
								max={max}
								value={range[0]?.toString()}
								onChange={onFromInputChange}
								className={cn("h-8 w-24", unit && "pr-8")}
							/>
							{unit && (
								<span className="absolute top-0 right-0 bottom-0 flex items-center rounded-r-md bg-accent px-2 text-sm text-muted-foreground">
									{unit}
								</span>
							)}
						</div>
						<Label htmlFor={`${id}-to`} className="sr-only">
							to
						</Label>
						<div className="relative">
							<Input
								id={`${id}-to`}
								type="number"
								aria-valuemin={min}
								aria-valuemax={max}
								inputMode="numeric"
								pattern="[0-9]*"
								placeholder={max.toString()}
								min={min}
								max={max}
								value={range[1]?.toString()}
								onChange={onToInputChange}
								className={cn("h-8 w-24", unit && "pr-8")}
							/>
							{unit && (
								<span className="absolute top-0 right-0 bottom-0 flex items-center rounded-r-md bg-accent px-2 text-sm text-muted-foreground">
									{unit}
								</span>
							)}
						</div>
					</div>
					<Label htmlFor={`${id}-slider`} className="sr-only">
						{title} slider
					</Label>
					<Slider
						id={`${id}-slider`}
						min={min}
						max={max}
						step={step}
						value={range}
						onValueChange={(value) => {
							onSliderValueChange(value as RangeValue);
						}}
					/>
				</div>
				<Button
					aria-label={`Clear ${title} filter`}
					variant="outline"
					size="sm"
					onClick={onReset}
				>
					Clear
				</Button>
			</PopoverContent>
		</Popover>
	);
}
