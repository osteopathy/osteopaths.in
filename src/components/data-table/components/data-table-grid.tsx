import * as React from "react";
import { type CSSProperties, Fragment, type ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useDataTable } from "./data-table-provider";
import {
	type Cell,
	type Column,
	flexRender,
	type Header,
	type HeaderGroup,
	type Row,
} from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/features";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { DataTableColumnHeader } from "./data-table-column-header";

const headerCellSpacingVariants = cva("", {
	variants: {
		size: {
			dense: "px-2.5 h-9",
			default: "px-4",
		},
	},
	defaultVariants: {
		size: "default",
	},
});

const bodyCellSpacingVariants = cva("", {
	variants: {
		size: {
			dense: "px-2.5 py-2",
			default: "px-4 py-3",
		},
	},
	defaultVariants: {
		size: "default",
	},
});

function getPinningStyles<TData extends object>(column: Column<DataTableFeatures, TData, unknown>): CSSProperties {
	const isPinned = column.getIsPinned();

	return {
		insetInlineStart: isPinned === "start" ? `${column.getStart("start")}px` : undefined,
		insetInlineEnd: isPinned === "end" ? `${column.getAfter("end")}px` : undefined,
		position: isPinned ? "sticky" : "relative",
		width: column.getSize(),
		zIndex: isPinned ? 1 : 0,
	};
}

function DataTableGridBase({ children }: { children: ReactNode }) {
	const { props } = useDataTable();

	return (
		<table
			data-slot="data-grid-table"
			className={cn(
				"w-full caption-bottom text-left !my-0 align-middle text-sm font-normal text-foreground rtl:text-right",
				!props.tableLayout?.columnsDraggable &&
				"border-separate border-spacing-0",
				props.tableLayout?.width === "fixed" ? "table-fixed" : "table-auto",
				props.tableClassNames?.base
			)}
		>
			{children}
		</table>
	);
}

function DataTableGridHead({ children }: { children: ReactNode }) {
	const { props } = useDataTable();

	return (
		<thead
			className={cn(
				props.tableClassNames?.header,
				props.tableLayout?.headerSticky && props.tableClassNames?.headerSticky
			)}
		>
			{children}
		</thead>
	);
}

function DataTableGridHeadRow<TData extends object>({
	children,
	headerGroup,
}: {
	children: ReactNode;
	headerGroup: HeaderGroup<DataTableFeatures, TData>;
}) {
	const { props } = useDataTable();

	return (
		<tr
			key={headerGroup.id}
			className={cn(
				"bg-muted/40",
				props.tableLayout?.headerBorder && "[&>th]:border-b",
				props.tableLayout?.cellBorder && "*:last:border-e-0",
				props.tableLayout?.stripped && "bg-transparent",
				props.tableLayout?.headerBackground === false && "bg-transparent",
				props.tableClassNames?.headerRow
			)}
		>
			{children}
		</tr>
	);
}

function DataTableGridHeadRowCell<TData extends object>({
	children,
	header,
	dndRef,
	dndStyle,
}: {
	children: ReactNode;
	header: Header<DataTableFeatures, TData, unknown>;
	dndRef?: React.Ref<HTMLTableCellElement>;
	dndStyle?: CSSProperties;
}) {
	const { props } = useDataTable();

	const { column } = header;
	const isPinned = column.getIsPinned();
	const isLastLeftPinned =
		isPinned === "start" && column.getIsLastColumn("start");
	const isFirstRightPinned =
		isPinned === "end" && column.getIsFirstColumn("end");
	const headerCellSpacing = headerCellSpacingVariants({
		size: props.tableLayout?.dense ? "dense" : "default",
	});

	return (
		<th
			key={header.id}
			ref={dndRef}
			style={{
				...(props.tableLayout?.width === "fixed" && {
					width: `${header.getSize()}px`,
				}),
				...(props.tableLayout?.columnsPinnable &&
					column.getCanPin() &&
					getPinningStyles(column)),
				...(dndStyle ? dndStyle : null),
			}}
			data-pinned={isPinned || undefined}
			data-last-col={
				isLastLeftPinned ? "start" : isFirstRightPinned ? "end" : undefined
			}
			className={cn(
				"relative h-10 text-left align-middle font-normal text-secondary-foreground/80 rtl:text-right [&:has([role=checkbox])]:pe-0",
				headerCellSpacing,
				props.tableLayout?.cellBorder && "border-e",
				props.tableLayout?.columnsResizable &&
				column.getCanResize() &&
				"truncate",
				props.tableLayout?.columnsPinnable &&
				column.getCanPin() &&
				"data-pinned:bg-muted/90 data-pinned:backdrop-blur-xs [&:not([data-pinned]):has(+[data-pinned])_div.cursor-col-resize:last-child]:opacity-0 [&[data-last-col=start]_div.cursor-col-resize:last-child]:opacity-0 [&[data-pinned=start][data-last-col=start]]:border-e! [&[data-pinned=end]:last-child_div.cursor-col-resize:last-child]:opacity-0 [&[data-pinned=end][data-last-col=end]]:border-s! [&[data-pinned][data-last-col]]:border-border",
				header.column.columnDef.meta?.headerClassName,
				column.getIndex() === 0 ||
					column.getIndex() === (header.headerGroup?.headers.length ?? 0) - 1
					? props.tableClassNames?.edgeCell
					: ""
			)}
		>
			{children}
		</th>
	);
}

function DataTableGridHeadRowCellResize<TData extends object>({
	header,
}: {
	header: Header<DataTableFeatures, TData, unknown>;
}) {
	const { column } = header;

	return (
		<div
			{...{
				onDoubleClick: () => column.resetSize(),
				onMouseDown: header.getResizeHandler(),
				onTouchStart: header.getResizeHandler(),
				className:
					"absolute top-0 h-full w-4 cursor-col-resize user-select-none touch-none -end-2 z-10 flex justify-center before:absolute before:w-px before:inset-y-0 before:bg-border before:-translate-x-px",
			}}
		/>
	);
}

function DataTableGridRowSpacer() {
	return <tbody aria-hidden="true" className="h-2"></tbody>;
}

function DataTableGridBody({ children }: { children: ReactNode }) {
	const { props } = useDataTable();

	return (
		<tbody
			className={cn(
				"[&_tr:last-child]:border-0",
				props.tableLayout?.rowRounded &&
				"[&_td:first-child]:rounded-s-lg [&_td:last-child]:rounded-e-lg",
				props.tableClassNames?.body
			)}
		>
			{children}
		</tbody>
	);
}

function DataTableGridBodyRowSkeleton({ children }: { children: ReactNode }) {
	const { table, props } = useDataTable();

	return (
		<tr
			className={cn(
				"hover:bg-muted/40 data-[state=selected]:bg-muted/50",
				props.onRowClick && "cursor-pointer",
				!props.tableLayout?.stripped &&
				props.tableLayout?.rowBorder &&
				"border-b border-border [&:not(:last-child)>td]:border-b",
				props.tableLayout?.cellBorder && "*:last:border-e-0",
				props.tableLayout?.stripped &&
				"odd:bg-muted/90 hover:bg-transparent odd:hover:bg-muted",
				table.options.enableRowSelection && "*:first:relative",
				props.tableClassNames?.bodyRow
			)}
		>
			{children}
		</tr>
	);
}

function DataTableGridBodyRowSkeletonCell<TData extends object>({
	children,
	column,
}: {
	children: ReactNode;
	column: Column<DataTableFeatures, TData, unknown>;
}) {
	const { props, table } = useDataTable();
	const bodyCellSpacing = bodyCellSpacingVariants({
		size: props.tableLayout?.dense ? "dense" : "default",
	});

	return (
		<td
			className={cn(
				"align-middle",
				bodyCellSpacing,
				props.tableLayout?.cellBorder && "border-e",
				props.tableLayout?.columnsResizable &&
				column.getCanResize() &&
				"truncate",
				column.columnDef.meta?.cellClassName,
				props.tableLayout?.columnsPinnable &&
				column.getCanPin() &&
				'data-pinned:backdrop-blur-xs" data-pinned:bg-background/90 [&[data-pinned=start][data-last-col=start]]:border-e! [&[data-pinned=end][data-last-col=end]]:border-s! [&[data-pinned][data-last-col]]:border-border',
				column.getIndex() === 0 ||
					column.getIndex() === table.getVisibleFlatColumns().length - 1
					? props.tableClassNames?.edgeCell
					: ""
			)}
		>
			{children}
		</td>
	);
}

function DataTableGridBodyRow<TData extends object>({
	children,
	row,
	dndRef,
	dndStyle,
}: {
	children: ReactNode;
	row: Row<DataTableFeatures, TData>;
	dndRef?: React.Ref<HTMLTableRowElement>;
	dndStyle?: CSSProperties;
}) {
	const { props, table } = useDataTable();

	return (
		<tr
			ref={dndRef}
			style={{ ...(dndStyle ? dndStyle : null) }}
			data-state={
				table.options.enableRowSelection && row.getIsSelected()
					? "selected"
					: undefined
			}
			onClick={(event) => {
				if (props.onRowClick) {
					props.onRowClick(row.original);
					return;
				}
				if (table.options.enableRowSelection) {
					const target = event.target as HTMLElement;
					if (target.closest('button, a, input, select, textarea, [contenteditable="true"], [role="button"]')) {
						return;
					}
					row.toggleSelected();
				}
			}}
			className={cn(
				"hover:bg-muted/40 data-[state=selected]:bg-muted/50",
				(props.onRowClick || table.options.enableRowSelection) &&
					"cursor-pointer",
				!props.tableLayout?.stripped &&
				props.tableLayout?.rowBorder &&
				"border-b border-border [&:not(:last-child)>td]:border-b",
				props.tableLayout?.cellBorder && "*:last:border-e-0",
				props.tableLayout?.stripped &&
				"odd:bg-muted/90 hover:bg-transparent odd:hover:bg-muted",
				table.options.enableRowSelection && "*:first:relative",
				props.tableClassNames?.bodyRow
			)}
		>
			{children}
		</tr>
	);
}

function DataTableGridBodyRowExpandded<TData extends object>({ row }: { row: Row<DataTableFeatures, TData> }) {
	const { props, table } = useDataTable();

	return (
		<tr
			className={cn(
				props.tableLayout?.rowBorder && "[&:not(:last-child)>td]:border-b"
			)}
		>
			<td colSpan={row.getVisibleCells().length}>
				{table
					.getAllColumns()
					.find((column) => column.columnDef.meta?.expandedContent)
					?.columnDef.meta?.expandedContent?.(row.original)}
			</td>
		</tr>
	);
}

function DataTableGridBodyRowCell<TData extends object>({
	children,
	cell,
	dndRef,
	dndStyle,
}: {
	children: ReactNode;
	cell: Cell<DataTableFeatures, TData, unknown>;
	dndRef?: React.Ref<HTMLTableCellElement>;
	dndStyle?: CSSProperties;
}) {
	const { props } = useDataTable();

	const { column, row } = cell;
	const isPinned = column.getIsPinned();
	const isLastLeftPinned =
		isPinned === "start" && column.getIsLastColumn("start");
	const isFirstRightPinned =
		isPinned === "end" && column.getIsFirstColumn("end");
	const bodyCellSpacing = bodyCellSpacingVariants({
		size: props.tableLayout?.dense ? "dense" : "default",
	});

	return (
		<td
			key={cell.id}
			ref={dndRef}
			{...(props.tableLayout?.columnsDraggable && !isPinned ? { cell } : {})}
			style={{
				...(props.tableLayout?.columnsPinnable &&
					column.getCanPin() &&
					getPinningStyles(column)),
				...(dndStyle ? dndStyle : null),
			}}
			data-pinned={isPinned || undefined}
			data-last-col={
				isLastLeftPinned ? "start" : isFirstRightPinned ? "end" : undefined
			}
			className={cn(
				"align-middle",
				bodyCellSpacing,
				props.tableLayout?.cellBorder && "border-e",
				props.tableLayout?.columnsResizable &&
				column.getCanResize() &&
				"truncate",
				cell.column.columnDef.meta?.cellClassName,
				props.tableLayout?.columnsPinnable &&
				column.getCanPin() &&
				'data-pinned:backdrop-blur-xs" data-pinned:bg-background/90 [&[data-pinned=start][data-last-col=start]]:border-e! [&[data-pinned=end][data-last-col=end]]:border-s! [&[data-pinned][data-last-col]]:border-border',
				column.getIndex() === 0 ||
					column.getIndex() === row.getVisibleCells().length - 1
					? props.tableClassNames?.edgeCell
					: ""
			)}
		>
			{children}
		</td>
	);
}

function DataTableGridEmpty() {
	const { table, props } = useDataTable();
	const totalColumns = table.getAllColumns().length;

	return (
		<tr>
			<td
				colSpan={totalColumns}
				className="py-6 text-center text-muted-foreground"
			>
				{props.emptyMessage || "No data available"}
			</td>
		</tr>
	);
}

function DataTableGridLoader() {
	const { props } = useDataTable();

	return (
		<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
			<div className="flex items-center gap-2 rounded-md border bg-card px-4 py-2 text-sm leading-none font-medium text-muted-foreground shadow-xs">
				<svg
					className="-ml-1 h-5 w-5 animate-spin text-muted-foreground"
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
				>
					<circle
						className="opacity-25"
						cx="12"
						cy="12"
						r="10"
						stroke="currentColor"
						strokeWidth="3"
					></circle>
					<path
						className="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
					></path>
				</svg>
				{props.loadingMessage || "Loading..."}
			</div>
		</div>
	);
}

function DataTableGridRowSelect<TData extends object>({
	row,
}: {
	row: Row<DataTableFeatures, TData>;
	size?: "sm" | "md" | "lg";
}) {
	return (
		<>
			<div
				className={cn(
					"absolute inset-s-0 top-0 bottom-0 hidden w-0.5 bg-primary",
					row.getIsSelected() && "block"
				)}
			></div>
			<Checkbox
				checked={row.getIsSelected()}
				onCheckedChange={(value) => row.toggleSelected(!!value)}
				aria-label="Select row"
				className="align-[inherit]"
			/>
		</>
	);
}

function DataTableGridRowSelectAll() {
	const { table, recordCount, isLoading } = useDataTable();

	return (
		<Checkbox
			checked={table.getIsAllPageRowsSelected()}
			indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
			disabled={isLoading || recordCount === 0}
			onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
			aria-label="Select all"
			className="align-[inherit]"
		/>
	);
}

function DataTableGrid() {
	const { table, isLoading, props } = useDataTable();
	const pagination = table.state.pagination;

	return (
		<DataTableGridBase>
			<DataTableGridHead>
				{table
					.getHeaderGroups()
					.map((headerGroup, index) => {
						return (
							<DataTableGridHeadRow headerGroup={headerGroup} key={index}>
								{headerGroup.headers.map((header, index) => {
									const { column } = header;
									if (typeof header.column.columnDef.header === "string" && (column.getCanSort() || column.getCanFilter() || column.getCanPin() || column.getCanResize() || column.getCanHide())) {
										return (
											<DataTableGridHeadRowCell header={header} key={index}>
												<DataTableColumnHeader title={header.column.columnDef.header} column={column} />
											</DataTableGridHeadRowCell>
										)
									}
									return (
										<DataTableGridHeadRowCell header={header} key={index}>
											{header.isPlaceholder
												? null
												: flexRender(
													header.column.columnDef.header,
													header.getContext()
												)}
											{props.tableLayout?.columnsResizable &&
												column.getCanResize() && (
													<DataTableGridHeadRowCellResize header={header} />
												)}
										</DataTableGridHeadRowCell>
									);
								})}
							</DataTableGridHeadRow>
						);
					})}
			</DataTableGridHead>

			{(props.tableLayout?.stripped || !props.tableLayout?.rowBorder) && (
				<DataTableGridRowSpacer />
			)}

			<DataTableGridBody>
				{isLoading &&
					props.loadingMode === "skeleton" &&
					pagination?.pageSize ? (
					// Show skeleton loading immediately
					Array.from({ length: pagination.pageSize }).map((_, rowIndex) => (
						<DataTableGridBodyRowSkeleton key={rowIndex}>
							{table.getVisibleFlatColumns().map((column, colIndex) => {
								return (
									<DataTableGridBodyRowSkeletonCell
										column={column}
										key={colIndex}
									>
										{column.columnDef.meta?.skeleton}
									</DataTableGridBodyRowSkeletonCell>
								);
							})}
						</DataTableGridBodyRowSkeleton>
					))
				) : isLoading && props.loadingMode === "spinner" ? (
					// Show spinner loading immediately
					<tr>
						<td colSpan={table.getVisibleFlatColumns().length} className="p-8">
							<div className="flex items-center justify-center">
								<svg
									className="mr-3 -ml-1 h-5 w-5 animate-spin text-muted-foreground"
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 24 24"
								>
									<circle
										className="opacity-25"
										cx="12"
										cy="12"
										r="10"
										stroke="currentColor"
										strokeWidth="4"
									></circle>
									<path
										className="opacity-75"
										fill="currentColor"
										d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
									></path>
								</svg>
								{props.loadingMessage || "Loading..."}
							</div>
						</td>
					</tr>
				) : table.getRowModel().rows.length ? (
					// Show actual data when not loading
						table.getRowModel().rows.map((row, index) => {
						return (
							<Fragment key={row.id}>
								<DataTableGridBodyRow row={row} key={index}>
									{row
										.getVisibleCells()
										.map((cell, colIndex) => {
											return (
												<DataTableGridBodyRowCell cell={cell} key={colIndex}>
													{flexRender(
														cell.column.columnDef.cell,
														cell.getContext()
													)}
												</DataTableGridBodyRowCell>
											);
										})}
								</DataTableGridBodyRow>
								{row.getIsExpanded() && (
									<DataTableGridBodyRowExpandded row={row} />
								)}
							</Fragment>
						);
					})
				) : (
					<DataTableGridEmpty />
				)}
			</DataTableGridBody>
		</DataTableGridBase>
	);
}

export {
	DataTableGrid,
	DataTableGridBase,
	DataTableGridBody,
	DataTableGridBodyRow,
	DataTableGridBodyRowCell,
	DataTableGridBodyRowExpandded,
	DataTableGridBodyRowSkeleton,
	DataTableGridBodyRowSkeletonCell,
	DataTableGridEmpty,
	DataTableGridHead,
	DataTableGridHeadRow,
	DataTableGridHeadRowCell,
	DataTableGridHeadRowCellResize,
	DataTableGridLoader,
	DataTableGridRowSelect,
	DataTableGridRowSelectAll,
	DataTableGridRowSpacer,
};
