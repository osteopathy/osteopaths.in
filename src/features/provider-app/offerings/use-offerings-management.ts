import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import {
	createOfferingFn,
	deleteOfferingFn,
	updateOfferingFn,
} from "./functions";
import type { CreateOfferingFormValues, EditOfferingFormValues } from "./form";
import { offeringsQueryOptions, providerAppQueryKeys } from "../query-options";

export function useOfferingsManagement(enabled: boolean) {
	const deleteOffering = useServerFn(deleteOfferingFn);
	const queryClient = useQueryClient();

	const query = useQuery({
		...offeringsQueryOptions(),
		enabled,
	});

	const createMutation = useFormServerMutation(createOfferingFn, {
		onSuccess: () => queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.offerings }),
	});
	const updateMutation = useFormServerMutation(updateOfferingFn, {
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
		save: ({ id, input }: { id?: string; input: CreateOfferingFormValues | EditOfferingFormValues }) =>
			id ? updateMutation.onSubmit(input as EditOfferingFormValues) : createMutation.onSubmit(input as CreateOfferingFormValues),
		remove: deleteMutation.mutateAsync,
		isSaving: createMutation.isPending || updateMutation.isPending,
		isRemoving: deleteMutation.isPending,
		createError: createMutation.error,
		updateError: updateMutation.error,
		createFormErrors: createMutation.formErrors,
		updateFormErrors: updateMutation.formErrors,
	};
}