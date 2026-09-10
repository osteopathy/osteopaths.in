import type * as React from "react";
import type { ReactNode } from "react";
import {
	columnFacetingFeature,
	columnFilteringFeature,
	columnOrderingFeature,
	columnPinningFeature,
	columnResizingFeature,
	columnSizingFeature,
	columnVisibilityFeature,
	createExpandedRowModel,
	createFacetedRowModel,
	createFacetedUniqueValues,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	globalFilteringFeature,
	metaHelper,
	rowExpandingFeature,
	rowPaginationFeature,
	rowPinningFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_alphanumericCaseSensitive,
	sortFn_basic,
	sortFn_datetime,
	sortFn_text,
	sortFn_textCaseSensitive,
	tableFeatures,
	type ReactTable,
} from "@tanstack/react-table";

export interface DataTableColumnCellEdit<TData> {
	editable?: boolean | ((row: TData) => boolean);
	parse?: (raw: string, row: TData) => unknown;
	format?: (value: unknown, row: TData) => string;
	clearValue?: unknown;
	control?: "text" | "textarea";
}

export interface DataTableColumnMeta<TData = any> {
	label?: string;
	placeholder?: string;
	variant?: "text" | "number" | "date" | "dateRange" | "boolean" | "select" | "multiSelect" | "range";
	options?: Array<{
		label: string;
		value: string;
		count?: number;
		icon?: React.FC<React.SVGProps<SVGSVGElement>>;
	}>;
	range?: [number, number];
	unit?: string;
	icon?: React.FC<React.SVGProps<SVGSVGElement>>;
	headerTitle?: string;
	headerClassName?: string;
	cellClassName?: string;
	skeleton?: ReactNode;
	expandedContent?: (row: TData) => ReactNode;
	autoSize?: boolean;
	cellEdit?: DataTableColumnCellEdit<TData>;
	fillWidth?: boolean;
}

/** The v9 feature contract shared by every table in the application. */
export const dataTableFeatures = tableFeatures({
	columnVisibilityFeature,
	columnOrderingFeature,
	columnPinningFeature,
	columnSizingFeature,
	columnResizingFeature,
	columnFilteringFeature,
	columnFacetingFeature,
	globalFilteringFeature,
	rowSortingFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowExpandingFeature,
	rowPinningFeature,
	sortedRowModel: createSortedRowModel(),
	filteredRowModel: createFilteredRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	expandedRowModel: createExpandedRowModel(),
	facetedRowModel: createFacetedRowModel(),
	facetedUniqueValues: createFacetedUniqueValues(),
	sortFns: {
		alphanumeric: sortFn_alphanumeric,
		alphanumericCaseSensitive: sortFn_alphanumericCaseSensitive,
		basic: sortFn_basic,
		datetime: sortFn_datetime,
		text: sortFn_text,
		textCaseSensitive: sortFn_textCaseSensitive,
	},
	columnMeta: metaHelper<DataTableColumnMeta<any>>(),
});

export type DataTableFeatures = typeof dataTableFeatures;

export type DataTableInstance<TData extends object> = ReactTable<
	DataTableFeatures,
	TData
>;
