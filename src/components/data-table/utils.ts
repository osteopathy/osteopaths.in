import type {
  ExtendedColumnFilter,
  FilterOperator,
  FilterVariant,
} from "@/components/data-table/types";
import type { Column } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/features";

import { dataTableConfig } from "@/components/data-table/config";

export function getCommonPinningStyles<TData extends object>({
  column,
  withBorder = false,
}: {
	column: Column<DataTableFeatures, TData, unknown>;
  withBorder?: boolean;
}): React.CSSProperties {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn =
		isPinned === "start" && column.getIsLastColumn("start");
  const isFirstRightPinnedColumn =
		isPinned === "end" && column.getIsFirstColumn("end");

  return {
    boxShadow: withBorder
      ? isLastLeftPinnedColumn
        ? "-4px 0 4px -4px var(--border) inset"
        : isFirstRightPinnedColumn
        ? "4px 0 4px -4px var(--border) inset"
        : undefined
      : undefined,
		insetInlineStart: isPinned === "start" ? `${column.getStart("start")}px` : undefined,
		insetInlineEnd: isPinned === "end" ? `${column.getAfter("end")}px` : undefined,
    opacity: isPinned ? 0.97 : 1,
    position: isPinned ? "sticky" : "relative",
    background: isPinned ? "var(--background)" : "var(--background)",
    width: column.getSize(),
    zIndex: isPinned ? 1 : 0,
  };
}

export function getFilterOperators(filterVariant: FilterVariant) {
  const operatorMap: Record<
    FilterVariant,
    { label: string; value: FilterOperator }[]
  > = {
    text: dataTableConfig.textOperators,
    number: dataTableConfig.numericOperators,
    range: dataTableConfig.numericOperators,
    date: dataTableConfig.dateOperators,
    dateRange: dataTableConfig.dateOperators,
    boolean: dataTableConfig.booleanOperators,
    select: dataTableConfig.selectOperators,
    multiSelect: dataTableConfig.multiSelectOperators,
  };

  return operatorMap[filterVariant] ?? dataTableConfig.textOperators;
}

export function getDefaultFilterOperator(filterVariant: FilterVariant) {
  const operators = getFilterOperators(filterVariant);

  return operators[0]?.value ?? (filterVariant === "text" ? "iLike" : "eq");
}

export function getValidFilters<TData extends object>(
  filters: ExtendedColumnFilter<TData>[]
): ExtendedColumnFilter<TData>[] {
  return filters.filter(
    (filter) =>
      filter.operator === "isEmpty" ||
      filter.operator === "isNotEmpty" ||
      (Array.isArray(filter.value)
        ? filter.value.length > 0
        : filter.value !== "" &&
          filter.value !== null &&
          filter.value !== undefined)
  );
}

export function formatDate(
  date: Date | string | number | undefined,
  format: "default" | "with-time" | "short" | "compact" = "default",
  opts: Intl.DateTimeFormatOptions = {}
) {
  if (!date) return "";

  try {
    switch (format) {
      case "with-time":
        return new Intl.DateTimeFormat("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "numeric",
          hour12: true,
        }).format(new Date(date));

      case "short":
        return new Intl.DateTimeFormat("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(new Date(date));

      case "compact":
        return new Intl.DateTimeFormat("en-US", {
          month: "numeric",
          day: "numeric",
          year: "2-digit",
        }).format(new Date(date));

      default:
        // Original behavior for backward compatibility
        return new Intl.DateTimeFormat("en-US", {
          month: opts.month ?? "long",
          day: opts.day ?? "numeric",
          year: opts.year ?? "numeric",
          ...opts,
        }).format(new Date(date));
    }
  } catch (_err) {
    return "";
  }
}

export function formatDateRange(
  startDateStr: Date | string | number,
  endDateStr: Date | string | number
) {
  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);

  const startDay = startDate.toLocaleDateString("en-US", { day: "numeric" });
  const startMonth = startDate.toLocaleDateString("en-US", { month: "short" });
  const startYear = startDate.toLocaleDateString("en-US", {
    year: "numeric",
  });

  const endDay = endDate.toLocaleDateString("en-US", { day: "numeric" });
  const endMonth = endDate.toLocaleDateString("en-US", { month: "short" });
  const endYear = endDate.toLocaleDateString("en-US", { year: "numeric" });

  if (startYear !== endYear) {
    return `${startMonth} ${startDay}, ${startYear} - ${endMonth} ${endDay}, ${endYear}`;
  }

  if (startMonth !== endMonth) {
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${startYear}`;
  }

  if (startDay !== endDay) {
    return `${startMonth} ${startDay}-${endDay}, ${startYear}`;
  }

  return `${startMonth} ${startDay}, ${startYear}`;
}
