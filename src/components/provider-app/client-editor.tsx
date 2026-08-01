import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import Form from "#/components/form";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import type { FieldRecord } from "#/components/form/config";
import type { FormErrors } from "#/components/form/validator";
import { clientFields } from "#/features/provider-app/clients.form";
import type { ClientRecord } from "#/features/provider-app/clients.server";

export function ClientEditor({
	mode,
	initialValues,
	onSaved,
	serverFn,
}: {
	mode: "create" | "edit";
	initialValues?: Partial<ClientRecord>;
	onSaved: () => Promise<void> | void;
	serverFn: (args: { data: Record<string, unknown> }) => Promise<unknown>;
}) {
	const queryClient = useQueryClient();
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [formSuccess, setFormSuccess] = useState<string | null>(null);

	const fields = useMemo<FieldRecord>(() => ({
		...clientFields,
		name: {
			...clientFields.name,
			defaultValue: initialValues?.name ?? "",
		},
		email: {
			...clientFields.email,
			defaultValue: initialValues?.email ?? "",
		},
		phone: {
			...clientFields.phone,
			defaultValue: initialValues?.phone ?? "",
		},
		status: {
			...clientFields.status,
			defaultValue: initialValues?.status ?? "active",
		},
		internalNotes: {
			...clientFields.internalNotes,
			defaultValue: initialValues?.internalNotes ?? "",
		},
	}), [initialValues]);

	const mutation = useMutation({
		mutationFn: async (payload: Record<string, unknown>) => {
			setErrorMessage(null);
			setFormSuccess(null);
			const data = {
				...payload,
				...(mode === "edit" && initialValues?.id ? { id: initialValues.id } : {}),
			};
			return serverFn({ data });
		},
		onSuccess: async () => {
			setFormSuccess(mode === "edit" ? "Client updated." : "Client created.");
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "clients"] });
			await onSaved();
		},
		onError: (error) => {
			setErrorMessage(error instanceof Error ? error.message : "Unable to save client.");
		},
	});

	async function handleSubmit(data: Record<string, unknown>, _setErrors: React.Dispatch<React.SetStateAction<FormErrors>>) {
		await mutation.mutateAsync(data);
	}

	return (
		<div className="space-y-4">
			{errorMessage ? (
				<Alert variant="destructive">
					<AlertTitle>Unable to save</AlertTitle>
					<AlertDescription>{errorMessage}</AlertDescription>
				</Alert>
			) : null}
			{formSuccess ? (
				<Alert>
					<AlertTitle>Saved</AlertTitle>
					<AlertDescription>{formSuccess}</AlertDescription>
				</Alert>
			) : null}
			<Form fields={fields} onSubmit={handleSubmit} className="space-y-4">
				{(Render) => (
					<>
						<Render className="grid gap-3 sm:grid-cols-2" />
						<div className="flex flex-wrap items-center gap-2">
							<Button type="submit" disabled={mutation.isPending}>
								{mode === "edit" ? "Save client" : "Save client"}
							</Button>
						</div>
					</>
				)}
			</Form>
		</div>
	);
}
