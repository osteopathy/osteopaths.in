"use client";
import type { DataTableInstance } from "@/components/data-table/features";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { DataTableProvider, DataTableContainer } from "./components/data-table-provider";
import { DataTableGrid } from "./components/data-table-grid";
import { DataTablePagination } from "./components/data-table-pagination";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface DataTableProps<TData extends object> extends React.ComponentProps<"div"> {
	table: DataTableInstance<TData>;
	actionBar?: React.ReactNode;
	emptyMessage?: React.ReactNode;
	showPagination?: boolean;
	loading?: boolean;
	onRowClick?: (row: TData) => void;
}

export { DataTableToolbar } from "./components/data-table-toolbar";
export { useDataTable } from "./hook";

export function DataTable<TData extends object>({
	table,
	actionBar,
	emptyMessage,
	showPagination = true,
	children,
	loading,
	className,
	onRowClick,
	recordCount,
	dense,
	...props
}: DataTableProps<TData> & { dense?: boolean; recordCount?: number }) {
	return (
		<div className={cn("flex w-full flex-col gap-2.5", className)} {...props}>
			{children}
			<DataTableProvider
				emptyMessage={emptyMessage}
				table={table}
				recordCount={table.getRowModel().rows?.length}
				isLoading={loading}
				loadingMode="skeleton"
				tableLayout={{
					columnsPinnable: true,
					columnsVisibility: true,
					width: "auto",
					dense,
				}}
				onRowClick={onRowClick}
			>
				<DataTableContainer>
					<ScrollArea>
						<DataTableGrid />
						<ScrollBar orientation="horizontal" />
					</ScrollArea>
				</DataTableContainer>
			</DataTableProvider>
			{showPagination && (
				<div className="flex flex-col gap-2.5">
					<DataTablePagination recordCount={recordCount} table={table} />
					{actionBar &&
						table.getFilteredSelectedRowModel().rows.length > 0 &&
						actionBar}
				</div>
			)}
		</div>
	);
}
