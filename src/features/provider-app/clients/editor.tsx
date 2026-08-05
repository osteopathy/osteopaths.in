import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Form from "#/components/form";
import type { FieldRecord } from "#/components/form/config";
import type { InferFormShape } from "#/components/form/schema";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { clientFields } from "./form";
import { createClientFn, updateClientFn } from "./functions";
import type { ClientRecord } from "./server";

type ClientFormValues = InferFormShape<typeof clientFields>;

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
	const fields = useMemo<FieldRecord>(() => ({
		...clientFields,
		name: { ...clientFields.name, defaultValue: initialValues?.name ?? "" },
		email: { ...clientFields.email, defaultValue: initialValues?.email ?? "" },
		phone: { ...clientFields.phone, defaultValue: initialValues?.phone ?? "" },
		status: { ...clientFields.status, defaultValue: initialValues?.status ?? "active" },
		internalNotes: { ...clientFields.internalNotes, defaultValue: initialValues?.internalNotes ?? "" },
	}), [initialValues]);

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

	async function handleSubmit(data: Record<string, unknown>) {
		const values = data as ClientFormValues;
		if (mode === "edit") {
			await updateMutation.onSubmit({ ...values, id: initialValues.id });
			return;
		}

		await createMutation.onSubmit(values);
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
