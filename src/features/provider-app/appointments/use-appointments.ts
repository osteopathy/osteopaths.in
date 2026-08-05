import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { transitionAppointmentFn } from "./functions";
import type { AppointmentListFilters } from "./server";
import { appointmentsQueryOptions, providerAppQueryKeys } from "../query-options";

export function useAppointments(enabled: boolean, filters: AppointmentListFilters) {
	const queryClient = useQueryClient();
	const query = useQuery({
		...appointmentsQueryOptions(filters),
		enabled,
	});
	const transitionMutation = useFormServerMutation(transitionAppointmentFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments });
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
