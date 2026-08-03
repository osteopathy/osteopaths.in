import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { listAppointmentsFn, transitionAppointmentFn } from "./functions";
import type { AppointmentListFilters, AppointmentRecord } from "./server";

const APPOINTMENTS_QUERY_KEY = ["provider-app", "appointments"] as const;

export function useAppointments(enabled: boolean, filters: AppointmentListFilters) {
	const listAppointments = useServerFn(listAppointmentsFn);
	const queryClient = useQueryClient();
	const query = useQuery<AppointmentRecord[]>({
		queryKey: [...APPOINTMENTS_QUERY_KEY, filters],
		queryFn: async () => listAppointments({ data: filters }) as Promise<AppointmentRecord[]>,
		enabled,
		placeholderData: keepPreviousData,
	});
	const transitionMutation = useFormServerMutation(transitionAppointmentFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: APPOINTMENTS_QUERY_KEY });
		},
	});

	return {
		appointments: query.data ?? [],
		isLoading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		error: query.error,
		retry: query.refetch,
		transition: transitionMutation.onSubmit,
		transitionError: transitionMutation.error,
		isTransitioning: transitionMutation.isPending,
	};
}
