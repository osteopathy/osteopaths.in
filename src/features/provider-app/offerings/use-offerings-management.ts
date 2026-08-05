import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
	createOfferingFn,
	deleteOfferingFn,
	updateOfferingFn,
} from "./functions";
import type { OfferingInput } from "./server";
import { offeringsQueryOptions, providerAppQueryKeys } from "../query-options";

export function useOfferingsManagement(enabled: boolean) {
	const createOffering = useServerFn(createOfferingFn);
	const updateOffering = useServerFn(updateOfferingFn);
	const deleteOffering = useServerFn(deleteOfferingFn);
	const queryClient = useQueryClient();

	const query = useQuery({
		...offeringsQueryOptions(),
		enabled,
	});

	const saveMutation = useMutation({
		mutationFn: ({ id, input }: { id?: string; input: OfferingInput }) =>
			id ? updateOffering({ data: { id, ...input } }) : createOffering({ data: input }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.offerings }),
	});

	const deleteMutation = useMutation({
		mutationFn: (id: string) => deleteOffering({ data: { id } }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.offerings }),
	});

	return {
		offerings: query.data ?? [],
		isLoading: query.isLoading,
		isRefreshing: query.isFetching && !query.isLoading,
		loadError: query.error,
		retry: query.refetch,
		save: saveMutation.mutateAsync,
		remove: deleteMutation.mutateAsync,
		isSaving: saveMutation.isPending,
		isRemoving: deleteMutation.isPending,
	};
}