import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
		queryFn: () => listClients({ data: filters }),
		enabled,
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
		clients: query.data ?? [],
		isLoading: query.isLoading,
		archive: archiveMutation.mutateAsync,
		restore: restoreMutation.mutateAsync,
		isArchiving: archiveMutation.isPending,
		isRestoring: restoreMutation.isPending,
	};
}
