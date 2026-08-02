import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAppointmentsFn } from "./functions";
import type { AppointmentListFilters, AppointmentRecord } from "./server";

const APPOINTMENTS_QUERY_KEY = ["provider-app", "appointments"] as const;

export function useAppointments(enabled: boolean, filters: AppointmentListFilters) {
	const listAppointments = useServerFn(listAppointmentsFn);
	const query = useQuery<AppointmentRecord[]>({
		queryKey: [...APPOINTMENTS_QUERY_KEY, filters],
		queryFn: async () => listAppointments({ data: filters }) as Promise<AppointmentRecord[]>,
		enabled,
		placeholderData: keepPreviousData,
	});

	return {
		appointments: query.data ?? [],
		isLoading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		error: query.error,
		retry: query.refetch,
	};
}
