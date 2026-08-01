import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { archiveClientFn, listClientsFn, restoreClientFn } from "./functions";
import type { ClientListFilters, ClientRecord } from "./server";

const CLIENTS_QUERY_KEY = ["provider-app", "clients"] as const;

export function useClientsManagement(enabled: boolean, filters: ClientListFilters) {
	const listClients = useServerFn(listClientsFn);
	const archiveClient = useServerFn(archiveClientFn);
	const restoreClient = useServerFn(restoreClientFn);
	const queryClient = useQueryClient();

	const query = useQuery<ClientRecord[]>({
		queryKey: [...CLIENTS_QUERY_KEY, filters],
		queryFn: async (): Promise<ClientRecord[]> => {
			const result = await listClients({ data: filters });
			return result as ClientRecord[];
		},
		enabled,
		placeholderData: keepPreviousData,
	});

	const archiveMutation = useMutation({
		mutationFn: (clientId: string) => archiveClient({ data: { clientId } }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY }),
	});

	const restoreMutation = useMutation({
		mutationFn: (clientId: string) => restoreClient({ data: { clientId } }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY }),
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
