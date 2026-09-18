import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { archiveClientFn, restoreClientFn } from "./functions";
import type { ClientListFilters, ClientRecord } from "./server";
import { clientsQueryOptions, providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";

export function useClientsManagement(enabled: boolean, filters: ClientListFilters) {
	const service = useProviderServiceParam();
	const archiveClient = useServerFn(archiveClientFn);
	const restoreClient = useServerFn(restoreClientFn);
	const queryClient = useQueryClient();

	const query = useQuery({
		...clientsQueryOptions(service, filters),
		enabled,
	});

	const archiveMutation = useMutation({
		mutationFn: (clientId: string) => archiveClient({ data: { service, clientId } }),
		onSuccess: (_result, clientId) => Promise.all([
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(clientId) }),
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(clientId) }),
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
		]),
	});

	const restoreMutation = useMutation({
		mutationFn: (clientId: string) => restoreClient({ data: { service, clientId } }),
		onSuccess: (_result, clientId) => Promise.all([
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(clientId) }),
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(clientId) }),
			queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
		]),
	});

	return {
		clients: (query.data ?? []) as ClientRecord[],
		isLoading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		error: query.error,
		retry: query.refetch,
		archive: archiveMutation.mutateAsync,
		restore: restoreMutation.mutateAsync,
		isArchiving: archiveMutation.isPending,
		isRestoring: restoreMutation.isPending,
	};
}
