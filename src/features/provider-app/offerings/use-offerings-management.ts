import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
	createOfferingFn,
	deleteOfferingFn,
	listOfferingsFn,
	updateOfferingFn,
} from "./functions";
import type { OfferingInput, OfferingRecord } from "./server";

const OFFERINGS_QUERY_KEY = ["provider-app", "offerings"] as const;

export function useOfferingsManagement(enabled: boolean) {
	const listOfferings = useServerFn(listOfferingsFn);
	const createOffering = useServerFn(createOfferingFn);
	const updateOffering = useServerFn(updateOfferingFn);
	const deleteOffering = useServerFn(deleteOfferingFn);
	const queryClient = useQueryClient();

	const query = useQuery<OfferingRecord[]>({
		queryKey: OFFERINGS_QUERY_KEY,
		queryFn: () => listOfferings(),
		enabled,
	});

	const saveMutation = useMutation({
		mutationFn: ({ id, input }: { id?: string; input: OfferingInput }) =>
			id ? updateOffering({ data: { id, ...input } }) : createOffering({ data: input }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: OFFERINGS_QUERY_KEY }),
	});

	const deleteMutation = useMutation({
		mutationFn: (id: string) => deleteOffering({ data: { id } }),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: OFFERINGS_QUERY_KEY }),
	});

	return {
		offerings: query.data ?? [],
		isLoading: query.isLoading,
		loadError: query.error,
		save: saveMutation.mutateAsync,
		remove: deleteMutation.mutateAsync,
		isSaving: saveMutation.isPending,
		isRemoving: deleteMutation.isPending,
	};
}