import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Column, ColumnDef } from "@tanstack/react-table";
import type { DataTableFeatures, DataTableInstance } from "@/components/data-table/features";
import type { DataTableColumnMeta } from "@/components/data-table/types";
import { Settings2, X } from "@hugeicons/core-free-icons";
import * as React from "react";
import { cn } from "@/lib/utils";
import { DataTableColumnVisibility } from "@/components/data-table/components/data-table-column-visibility";
import { DateFilter, FacetedFilter, SliderFilter } from "./data-table-filters";
import { HugeiconsIcon } from "@hugeicons/react";

interface DataTableToolbarProps<TData extends object> extends React.ComponentProps<"div"> {
	table: DataTableInstance<TData>;
	columns: ColumnDef<DataTableFeatures, TData>[];
}

export function DataTableToolbar<TData extends object>({
	table,
	children,
	className,
	columns: cols,
	...props
}: DataTableToolbarProps<TData>) {
	const isFiltered = table.state.columnFilters.length > 0;

	const columns = React.useMemo(
		() => table.getAllColumns().filter((column) => column.getCanFilter()),
		[table, cols]
	);

	const onReset = React.useCallback(() => {
		table.resetColumnFilters();
	}, [table]);

	return (
		<div
			role="toolbar"
			aria-orientation="horizontal"
			className={cn("flex w-full items-start justify-between gap-2", className)}
			{...props}
		>
			<div className="flex flex-1 flex-wrap items-center gap-2">
				{columns.map((column) => (
					<DataTableToolbarFilter key={column.id} column={column} />
				))}
				{isFiltered && (
					<Button
						aria-label="Reset filters"
						variant="outline"
						size="sm"
						className="border-dashed"
						onClick={onReset}
					>
						<HugeiconsIcon icon={X} />
						Reset
					</Button>
				)}
			</div>
			<div className="flex items-center gap-2">
				{children}
				<DataTableColumnVisibility
					table={table}
					trigger={
						<Button variant="outline" size="sm">
							<HugeiconsIcon icon={Settings2} />
							Columns
						</Button>
					}
				/>
			</div>
		</div>
	);
}
interface DataTableToolbarFilterProps<TData extends object> {
	column: Column<DataTableFeatures, TData, unknown>;
}

function DataTableToolbarFilter<TData extends object>({
	column,
}: DataTableToolbarFilterProps<TData>) {
	{
		const columnMeta = column.columnDef.meta as DataTableColumnMeta | undefined;

		const onFilterRender = React.useCallback(() => {
			if (!columnMeta?.variant) return null;

			switch (columnMeta.variant) {
				case "text":
					return (
						<Input
							placeholder={columnMeta.placeholder ?? columnMeta.label}
							value={(column.getFilterValue() as string) ?? ""}
							onChange={(event) => column.setFilterValue(event.target.value)}
							className="h-8 w-40 lg:w-56"
						/>
					);

				case "number":
					return (
						<div className="relative">
							<Input
								type="number"
								inputMode="numeric"
								placeholder={columnMeta.placeholder ?? columnMeta.label}
								value={(column.getFilterValue() as string) ?? ""}
								onChange={(event) => column.setFilterValue(event.target.value)}
								className={cn("h-8 w-30", columnMeta.unit && "pr-8")}
							/>
							{columnMeta.unit && (
								<span className="absolute top-0 right-0 bottom-0 flex items-center rounded-r-md bg-accent px-2 text-sm text-muted-foreground">
									{columnMeta.unit}
								</span>
							)}
						</div>
					);

				case "range":
					return (
						<SliderFilter
							column={column}
							title={columnMeta.label ?? column.id}
						/>
					);

				case "date":
				case "dateRange":
					return (
						<DateFilter
							column={column}
							title={columnMeta.label ?? column.id}
							multiple={columnMeta.variant === "dateRange"}
						/>
					);

				case "select":
				case "multiSelect":
					return (
						<FacetedFilter
							column={column}
							title={columnMeta.label ?? column.id}
							options={columnMeta.options ?? []}
							multiple={columnMeta.variant === "multiSelect"}
						/>
					);

				default:
					return null;
			}
		}, [column, columnMeta]);

		return onFilterRender();
	}
}
