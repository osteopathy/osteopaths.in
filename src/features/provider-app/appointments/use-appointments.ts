import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { transitionAppointmentFn } from "./functions";
import type { AppointmentListFilters } from "./server";
import { appointmentsQueryOptions, providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";

export function useAppointments(enabled: boolean, filters: AppointmentListFilters) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const query = useQuery({
		...appointmentsQueryOptions(service, filters),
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
		transition: (input: { appointmentId: string; status: "confirmed" | "rejected" | "cancelled" | "completed" | "no-show"; reason?: string }) =>
			transitionMutation.onSubmit({ service, ...input }),
		transitionError: transitionMutation.error,
		isTransitioning: transitionMutation.isPending,
	};
}
