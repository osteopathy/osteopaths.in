import { createContext, type ReactNode, useContext } from "react";
import { cn } from "@/lib/utils";
import {
	type ColumnFiltersState,
	type RowData,
	type SortingState,
	type Table,
} from "@tanstack/react-table";

declare module "@tanstack/react-table" {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	interface ColumnMeta<TData extends RowData, TValue> {
		headerTitle?: string;
		headerClassName?: string;
		cellClassName?: string;
		skeleton?: ReactNode;
		expandedContent?: (row: TData) => ReactNode;
	}
}

export type DataTableApiFetchParams = {
	pageIndex: number;
	pageSize: number;
	sorting?: SortingState;
	filters?: ColumnFiltersState;
	searchQuery?: string;
};

export type DataTableApiResponse<T> = {
	data: T[];
	empty: boolean;
	pagination: {
		total: number;
		page: number;
	};
};

export interface DataTableContextProps<TData extends object> {
	props: DataTableProps<TData>;
	table: Table<TData>;
	recordCount: number;
	isLoading: boolean;
}

export type DataTableRequestParams = {
	pageIndex: number;
	pageSize: number;
	sorting?: SortingState;
	columnFilters?: ColumnFiltersState;
};

export interface DataTableProps<TData extends RowData> {
	className?: string;
	table?: Table<TData>;
	recordCount: number;
	children?: ReactNode;
	onRowClick?: (row: TData) => void;
	isLoading?: boolean;
	loadingMode?: "skeleton" | "spinner";
	loadingMessage?: ReactNode | string;
	emptyMessage?: ReactNode | string;
	tableLayout?: {
		dense?: boolean;
		cellBorder?: boolean;
		rowBorder?: boolean;
		rowRounded?: boolean;
		stripped?: boolean;
		headerBackground?: boolean;
		headerBorder?: boolean;
		headerSticky?: boolean;
		width?: "auto" | "fixed";
		columnsVisibility?: boolean;
		columnsResizable?: boolean;
		columnsPinnable?: boolean;
		columnsMovable?: boolean;
		columnsDraggable?: boolean;
		rowsDraggable?: boolean;
	};
	tableClassNames?: {
		base?: string;
		header?: string;
		headerRow?: string;
		headerSticky?: string;
		body?: string;
		bodyRow?: string;
		footer?: string;
		edgeCell?: string;
	};
}

const DataTableContext = createContext<
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	DataTableContextProps<any> | undefined
>(undefined);

function useDataTable() {
	const context = useContext(DataTableContext);
	if (!context) {
		throw new Error("useDataTable must be used within a DataTableProvider");
	}
	return context;
}

function DataTableProvider<TData extends RowData>({
	children,
	table,
	...props
}: DataTableProps<TData> & { table: Table<TData> }) {
	const defaultProps: Partial<DataTableProps<TData>> = {
		loadingMode: "skeleton",
		tableLayout: {
			dense: false,
			cellBorder: false,
			rowBorder: true,
			rowRounded: false,
			stripped: false,
			headerSticky: false,
			headerBackground: true,
			headerBorder: true,
			width: "fixed",
			columnsVisibility: false,
			columnsResizable: false,
			columnsPinnable: false,
			columnsMovable: false,
			columnsDraggable: false,
			rowsDraggable: false,
		},
		tableClassNames: {
			base: "",
			header: "",
			headerRow: "",
			headerSticky: "sticky top-0 z-10 bg-card/95 backdrop-blur-sm",
			body: "",
			bodyRow: "",
			footer: "",
			edgeCell: "",
		},
	};

	const mergedProps: DataTableProps<TData> = {
		...defaultProps,
		...props,
		tableLayout: {
			...defaultProps.tableLayout,
			...(props.tableLayout || {}),
		},
		tableClassNames: {
			...defaultProps.tableClassNames,
			...(props.tableClassNames || {}),
		},
	};

	// Ensure table is provided
	if (!table) {
		throw new Error('DataTable requires a "table" prop');
	}

	return (
		<DataTableContext.Provider
			value={{
				props: mergedProps,
				table,
				recordCount: mergedProps.recordCount,
				isLoading: mergedProps.isLoading || false,
			}}
		>
			{children}
		</DataTableContext.Provider>
	);
}

function DataTableContainer({
	children,
	className,
	border = true,
}: {
	children: ReactNode;
	className?: string;
	border?: boolean;
}) {
	return (
		<div
			data-slot="data-table"
			className={cn(
				"relative w-full py-0 overflow-x-auto bg-card",
				border && "rounded-xl border border-border/60 shadow-sm",
				className
			)}
		>
			{children}
		</div>
	);
}

export { useDataTable, DataTableProvider, DataTableContainer };
