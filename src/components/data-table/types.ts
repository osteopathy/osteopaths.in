import type { DataTableConfig } from "@/components/data-table/config";
import type { FilterItemSchema } from "@/components/data-table/parsers";
import type { ColumnSort, Row } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/features";
export type { DataTableColumnMeta } from "@/components/data-table/features";

export interface Option {
	label: string;
	value: string;
	count?: number;
	icon?: React.FC<React.SVGProps<SVGSVGElement>>;
}

export type FilterOperator = DataTableConfig["operators"][number];
export type FilterVariant = DataTableConfig["filterVariants"][number];
export type JoinOperator = DataTableConfig["joinOperators"][number];

export interface ExtendedColumnSort<TData extends object> extends Omit<ColumnSort, "id"> {
	id: Extract<keyof TData, string>;
}

export interface ExtendedColumnFilter<TData extends object> extends FilterItemSchema {
	id: Extract<keyof TData, string>;
}

export interface DataTableRowAction<TData extends object> {
	row: Row<DataTableFeatures, TData>;
	variant: "update" | "delete";
}
