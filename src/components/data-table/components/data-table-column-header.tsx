import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useDataTable } from "@/components/data-table/components/data-table-provider";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuPortal,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Column } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/features";
import {
	ArrowDown,
	ArrowLeft,
	ArrowLeft03Icon as ArrowLeftToLine,
	ArrowRight,
	ArrowRight03Icon as ArrowRightToLine,
	ArrowUp,
	Check,
	ChevronsUpDown,
	PinOff,
	Settings2,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

interface DataTableColumnHeaderProps<TData extends object, TValue>
	extends HTMLAttributes<HTMLDivElement> {
	column: Column<DataTableFeatures, TData, TValue>;
	title?: string;
	icon?: ReactNode;
	pinnable?: boolean;
	filter?: ReactNode;
	visibility?: boolean;
}

function DataTableColumnHeader<TData extends object, TValue>({
	column,
	title = "",
	icon,
	className,
	filter,
	visibility = false,
}: DataTableColumnHeaderProps<TData, TValue>) {
	const { isLoading, table, props, recordCount } = useDataTable();

	const moveColumn = (direction: "left" | "right") => {
		const currentOrder = [...table.state.columnOrder]; // Get current column order
		const currentIndex = currentOrder.indexOf(column.id); // Get current index of the column

		if (direction === "left" && currentIndex > 0) {
			// Move column left
			const newOrder = [...currentOrder];
			const [movedColumn] = newOrder.splice(currentIndex, 1);
			newOrder.splice(currentIndex - 1, 0, movedColumn);
			table.setColumnOrder(newOrder); // Update column order
		}

		if (direction === "right" && currentIndex < currentOrder.length - 1) {
			// Move column right
			const newOrder = [...currentOrder];
			const [movedColumn] = newOrder.splice(currentIndex, 1);
			newOrder.splice(currentIndex + 1, 0, movedColumn);
			table.setColumnOrder(newOrder); // Update column order
		}
	};

	const canMove = (direction: "left" | "right"): boolean => {
		const currentOrder = table.state.columnOrder;
		const currentIndex = currentOrder.indexOf(column.id);
		if (direction === "left") {
			return currentIndex > 0;
		} else {
			return currentIndex < currentOrder.length - 1;
		}
	};

	const headerControls = () => {
		return (
			<div className="flex h-full items-center justify-between gap-1.5">
				<DropdownMenu>
					<DropdownMenuTrigger render={
						<Button
							variant="ghost"
							className={cn(
								"-ms-2 h-7 rounded-md px-2 font-normal text-secondary-foreground/80 hover:bg-secondary hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground",
								className
							)}
							disabled={isLoading || recordCount === 0}
						>
							{icon && icon}
							{title}
							{column.getCanSort() &&
								(column.getIsSorted() === "desc" ? (
									<HugeiconsIcon icon={ArrowDown} className="mt-px size-[0.7rem]!" />
								) : column.getIsSorted() === "asc" ? (
									<HugeiconsIcon icon={ArrowUp} className="mt-px size-[0.7rem]!" />
								) : (
									<HugeiconsIcon icon={ChevronsUpDown} className="mt-px size-[0.7rem]!" />
								))}
						</Button>}>
					</DropdownMenuTrigger>
					<DropdownMenuContent className="w-40" align="start">
						{filter && <DropdownMenuLabel>{filter}</DropdownMenuLabel>}

						{filter &&
							(column.getCanSort() || column.getCanPin() || visibility) && (
								<DropdownMenuSeparator />
							)}

						{column.getCanSort() && (
							<>
								<DropdownMenuItem
									onClick={() => {
										if (column.getIsSorted() === "asc") {
											column.clearSorting();
										} else {
											column.toggleSorting(false);
										}
									}}
									disabled={!column.getCanSort()}
								>
									<HugeiconsIcon icon={ArrowUp} className="size-3.5!" />
									<span className="grow">Asc</span>
									{column.getIsSorted() === "asc" && (
										<HugeiconsIcon icon={Check} className="size-4 text-primary opacity-100!" />
									)}
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => {
										if (column.getIsSorted() === "desc") {
											column.clearSorting();
										} else {
											column.toggleSorting(true);
										}
									}}
									disabled={!column.getCanSort()}
								>
									<HugeiconsIcon icon={ArrowDown} className="size-3.5!" />
									<span className="grow">Desc</span>
									{column.getIsSorted() === "desc" && (
										<HugeiconsIcon icon={Check} className="size-4 text-primary opacity-100!" />
									)}
								</DropdownMenuItem>
							</>
						)}

						{(filter || column.getCanSort()) &&
							(column.getCanSort() || column.getCanPin() || visibility) && (
								<DropdownMenuSeparator />
							)}

						{props.tableLayout?.columnsPinnable && column.getCanPin() && (
							<>
								<DropdownMenuItem
									onClick={() =>
									column.pin(column.getIsPinned() === "start" ? false : "start")
									}
								>
									<HugeiconsIcon icon={ArrowLeftToLine} className="size-3.5!" aria-hidden="true" />
									<span className="grow">Pin to start</span>
									{column.getIsPinned() === "start" && (
										<HugeiconsIcon icon={Check} className="size-4 text-primary opacity-100!" />
									)}
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() =>
										column.pin(
											column.getIsPinned() === "end" ? false : "end"
										)
									}
								>
									<HugeiconsIcon icon={ArrowRightToLine} className="size-3.5!" aria-hidden="true" />
									<span className="grow">Pin to end</span>
									{column.getIsPinned() === "end" && (
										<HugeiconsIcon icon={Check} className="size-4 text-primary opacity-100!" />
									)}
								</DropdownMenuItem>
							</>
						)}

						{props.tableLayout?.columnsMovable && (
							<>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => moveColumn("left")}
									disabled={!canMove("left") || column.getIsPinned() !== false}
								>
									<HugeiconsIcon icon={ArrowLeft} className="size-3.5!" aria-hidden="true" />
									<span>Move to Left</span>
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => moveColumn("right")}
									disabled={!canMove("right") || column.getIsPinned() !== false}
								>
									<HugeiconsIcon icon={ArrowRight} className="size-3.5!" aria-hidden="true" />
									<span>Move to Right</span>
								</DropdownMenuItem>
							</>
						)}

						{props.tableLayout?.columnsVisibility &&
							visibility &&
							(column.getCanSort() || column.getCanPin() || filter) && (
								<DropdownMenuSeparator />
							)}

						{props.tableLayout?.columnsVisibility && visibility && (
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>
									<HugeiconsIcon icon={Settings2} className="size-3.5!" />
									<span>Columns</span>
								</DropdownMenuSubTrigger>
								<DropdownMenuPortal>
									<DropdownMenuSubContent>
										{table
											.getAllColumns()
											.filter(
												(col) =>
													typeof col.accessorFn !== "undefined" &&
													col.getCanHide()
											)
											.map((col) => {
												return (
													<DropdownMenuCheckboxItem
														key={col.id}
														checked={col.getIsVisible()}
														onSelect={(event) => event.preventDefault()}
														onCheckedChange={(value) =>
															col.toggleVisibility(!!value)
														}
														className="capitalize"
													>
														{col.columnDef.meta?.headerTitle || col.id}
													</DropdownMenuCheckboxItem>
												);
											})}
									</DropdownMenuSubContent>
								</DropdownMenuPortal>
							</DropdownMenuSub>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
				{props.tableLayout?.columnsPinnable &&
					column.getCanPin() &&
					column.getIsPinned() && (
						<Button
							size="icon-sm"
							variant="ghost"
							className="-me-1 size-7 rounded-md"
							onClick={() => column.pin(false)}
							aria-label={`Unpin ${title} column`}
							title={`Unpin ${title} column`}
						>
							<HugeiconsIcon icon={PinOff} className="size-3.5! opacity-50!" aria-hidden="true" />
						</Button>
					)}
			</div>
		);
	};

	if (
		props.tableLayout?.columnsMovable ||
		(props.tableLayout?.columnsVisibility && visibility) ||
		(props.tableLayout?.columnsPinnable && column.getCanPin()) ||
		filter
	) {
		return headerControls();
	}

	if (
		column.getCanSort() ||
		(props.tableLayout?.columnsResizable && column.getCanResize())
	) {
		return (
			<div className="flex h-full items-center">
				<Button
					variant="ghost"
					className={cn(
						"-ms-2 h-7 rounded-md px-2 font-normal text-secondary-foreground/80 hover:bg-secondary hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground",
						className
					)}
					disabled={isLoading || recordCount === 0}
					onClick={() => {
						const isSorted = column.getIsSorted();
						if (isSorted === "asc") {
							column.toggleSorting(true);
						} else if (isSorted === "desc") {
							column.clearSorting();
						} else {
							column.toggleSorting(false);
						}
					}}
				>
					{icon && icon}
					{title}

					{column.getCanSort() &&
						(column.getIsSorted() === "desc" ? (
							<HugeiconsIcon icon={ArrowDown} className="mt-px size-[0.7rem]!" />
						) : column.getIsSorted() === "asc" ? (
							<HugeiconsIcon icon={ArrowUp} className="mt-px size-[0.7rem]!" />
						) : (
							<HugeiconsIcon icon={ChevronsUpDown} className="mt-px size-[0.7rem]!" />
						))}
				</Button>
			</div>
		);
	}

	return (
		<div
			className={cn(
				"inline-flex h-full items-center gap-1.5 text-[0.8125rem] leading-[calc(1.125/0.8125)] font-normal text-secondary-foreground/80 [&_svg]:size-3.5 [&_svg]:opacity-60",
				className
			)}
		>
			{icon && icon}
			{title}
		</div>
	);
}

export { DataTableColumnHeader, type DataTableColumnHeaderProps };
