import * as React from "react";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableInstance } from "@/components/data-table/features";

function DataTableColumnVisibility<TData extends object>({
	table,
	trigger,
}: {
	table: DataTableInstance<TData>;
	trigger: React.ReactElement<
		Record<string, unknown>,
		string | React.JSXElementConstructor<any>
	>;
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={trigger} />
			<DropdownMenuContent align="end" className="min-w-37.5">
				{table
					.getAllColumns()
					.filter(
						(column) =>
							typeof column.accessorFn !== "undefined" && column.getCanHide()
					)
					.map((column) => {
						return (
							<DropdownMenuCheckboxItem
								key={column.id}
								className="capitalize"
								checked={column.getIsVisible()}
								onSelect={(event) => event.preventDefault()}
								onCheckedChange={(value) => column.toggleVisibility(!!value)}
							>
								{column.columnDef.meta?.headerTitle || column.id}
							</DropdownMenuCheckboxItem>
						);
					})}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

export { DataTableColumnVisibility };
