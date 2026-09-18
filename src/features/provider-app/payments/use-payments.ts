import { useQuery } from "@tanstack/react-query";
import type { PaymentListFilters, PaymentRecord, PaymentStatus } from "./server";
import { paymentsQueryOptions } from "../query-options";

export function usePayments(service: string, enabled: boolean, filters: PaymentListFilters) {
	const query = useQuery({ ...paymentsQueryOptions(service, filters), enabled });
	return {
		payments: query.data ?? [],
		isLoading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		error: query.error,
		retry: query.refetch,
	};
}

export type { PaymentListFilters, PaymentRecord, PaymentStatus };
