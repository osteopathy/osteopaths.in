import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Form from "#/components/form";
import { addDefaultValues } from "#/components/form/helpers";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { createClientFields, editClientFields, type CreateClientFormValues, type EditClientFormValues } from "./form";
import { createClientFn, updateClientFn } from "./functions";
import type { ClientRecord } from "./server";

export function ClientEditor({
	mode,
	initialValues,
	onSaved,
}: {
	mode: "create" | "edit";
	initialValues?: Partial<ClientRecord>;
		onSaved: () => Promise<void> | void;
}) {
	const queryClient = useQueryClient();
	const fields = useMemo(() => {
		if (mode === "create") {
			return createClientFields;
		}
		return addDefaultValues(editClientFields, {
			id: initialValues?.id ?? "",
			name: initialValues?.name ?? "",
			email: initialValues?.email ?? "",
			phone: initialValues?.phone ?? "",
			status: initialValues?.status ?? "active",
			internalNotes: initialValues?.internalNotes ?? "",
		});
	}, [initialValues, mode]);

	const createMutation = useFormServerMutation(createClientFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
			await onSaved();
		},
	});
	const updateMutation = useFormServerMutation(updateClientFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
			await onSaved();
		},
	});
	const mutation = mode === "edit" ? updateMutation : createMutation;

	if (mode === "edit" && !initialValues?.id) {
		return <p className="text-sm text-destructive" role="alert">Client id is required to edit a client.</p>;
	}

	async function handleSubmit(data: CreateClientFormValues | EditClientFormValues) {
		if (mode === "edit") {
			await updateMutation.onSubmit(data as EditClientFormValues);
			return;
		}

		await createMutation.onSubmit(data as CreateClientFormValues);
	}

	return (
		<div className="space-y-4">
			{mutation.error ? <p className="text-sm text-destructive">{mutation.error}</p> : null}
			<Form fields={fields} errors={mutation.formErrors || undefined} onSubmit={handleSubmit} className="space-y-4">
				{(Render) => (
					<>
						<Render className="grid gap-3 sm:grid-cols-2" />
						<Button type="submit" disabled={mutation.isPending}>
							{mutation.isPending ? "Saving..." : "Save client"}
						</Button>
					</>
				)}
			</Form>
		</div>
	);
}
