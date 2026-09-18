import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Form from "#/components/form";
import { addDefaultValues } from "#/components/form/helpers";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { createClientFields, editClientFields, type CreateClientFormValues, type EditClientFormValues } from "./form";
import { createAndLinkClientFromAppointmentFn, createClientFn, findLikelyClientsFn, linkAppointmentClientFn, updateClientFn } from "./functions";
import type { ClientRecord, LikelyClientMatch } from "./server";
import { providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";

export function ClientEditor({
	mode,
	initialValues,
	appointmentId,
	onSaved,
}: {
	mode: "create" | "edit";
	initialValues?: Partial<ClientRecord>;
	appointmentId?: string;
	onSaved: (result?: { clientId?: string }) => Promise<void> | void;
}) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const [matchValues, setMatchValues] = useState({
		name: initialValues?.name ?? "",
		email: initialValues?.email ?? "",
		phone: initialValues?.phone ?? "",
	});
	const [attachCandidate, setAttachCandidate] = useState<LikelyClientMatch>();
	const likelyClientsQuery = useQuery({
		queryKey: ["provider-app", "likely-client-matches", appointmentId, matchValues.name, matchValues.email, matchValues.phone],
		queryFn: () => findLikelyClientsFn({
			data: {
				service,
				appointmentId: appointmentId ?? "",
				name: matchValues.name || undefined,
				email: matchValues.email || undefined,
				phone: matchValues.phone || undefined,
			},
		}),
		enabled: mode === "create" && Boolean(appointmentId),
	});
	const attachMutation = useMutation({
		mutationFn: (clientId: string) => linkAppointmentClientFn({ data: { service, appointmentId: appointmentId ?? "", clientId } }),
		onSuccess: async (_result, clientId) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(clientId) }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(clientId) }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
			]);
			await onSaved({ clientId });
		},
	});
	const fields = useMemo(() => {
		if (mode === "create") {
			return addDefaultValues(createClientFields, {
				name: initialValues?.name ?? "",
				email: initialValues?.email ?? "",
				phone: initialValues?.phone ?? "",
				status: initialValues?.status ?? "active",
				internalNotes: initialValues?.internalNotes ?? "",
			});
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
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
			]);
			await onSaved();
		},
	});
	const createAndLinkMutation = useFormServerMutation(createAndLinkClientFromAppointmentFn, {
		onSuccess: async (result) => {
			const clientId = (result as { client?: { id?: string } } | undefined)?.client?.id;
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
				clientId ? queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(clientId) }) : Promise.resolve(),
				clientId ? queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(clientId) }) : Promise.resolve(),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
			]);
			await onSaved({ clientId });
		},
	});
	const updateMutation = useFormServerMutation(updateClientFn, {
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clients }),
				initialValues?.id ? queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.client(initialValues.id) }) : Promise.resolve(),
				initialValues?.id ? queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.clientAppointments(initialValues.id) }) : Promise.resolve(),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments }),
			]);
			await onSaved();
		},
	});
	const mutation = mode === "edit" ? updateMutation : appointmentId ? createAndLinkMutation : createMutation;

	if (mode === "edit" && !initialValues?.id) {
		return <p className="text-sm text-destructive" role="alert">Client id is required to edit a client.</p>;
	}

	async function handleSubmit(data: CreateClientFormValues | EditClientFormValues) {
		if (mode === "edit") {
			await updateMutation.onSubmit({ service, ...(data as EditClientFormValues) });
			return;
		}

		if (appointmentId) {
			await createAndLinkMutation.onSubmit({ service, ...(data as CreateClientFormValues), appointmentId });
			return;
		}
		await createMutation.onSubmit({ service, ...(data as CreateClientFormValues) });
	}

	return (
		<div className="space-y-4">
			{appointmentId && likelyClientsQuery.isLoading ? <p className="text-sm text-muted-foreground" role="status" aria-live="polite">Checking for existing clients...</p> : null}
			{appointmentId && likelyClientsQuery.data && likelyClientsQuery.data.length > 0 ? (
				<div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3">
					<p className="text-sm font-medium">Possible existing clients</p>
					{likelyClientsQuery.data.map((match) => (
						<div key={match.client.id} className="flex items-center justify-between gap-3 text-sm">
							<span>{match.client.name} <span className="text-muted-foreground">({match.signals.join(" + ")} match{match.client.status !== "active" ? ` · ${match.client.status}` : ""})</span></span>
							<Button type="button" size="sm" variant="outline" onClick={() => setAttachCandidate(match)} disabled={attachMutation.isPending}>Attach existing client</Button>
						</div>
					))}
				</div>
			) : null}
			{attachMutation.error ? <p className="text-sm text-destructive" role="alert">{attachMutation.error instanceof Error ? attachMutation.error.message : "Unable to attach client."}</p> : null}
			{mutation.error ? <p className="text-sm text-destructive" role="alert">{mutation.error}</p> : null}
			<Form fields={fields} errors={mutation.formErrors || undefined} onValuesChange={(values) => setMatchValues({
				name: String(values.name ?? ""),
				email: String(values.email ?? ""),
				phone: String(values.phone ?? ""),
			})} onSubmit={handleSubmit} className="space-y-4">
				{(Render) => (
					<>
						<Render className="grid gap-3 sm:grid-cols-2" />
						<Button type="submit" disabled={mutation.isPending}>
							{mutation.isPending ? "Saving..." : "Save client"}
						</Button>
					</>
				)}
			</Form>
			<AlertDialog open={Boolean(attachCandidate)} onOpenChange={(open) => { if (!open) setAttachCandidate(undefined); }}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Attach existing client?</AlertDialogTitle>
						<AlertDialogDescription>
							{attachCandidate ? `Link this appointment to ${attachCandidate.client.name} without changing the Client profile or appointment snapshot.` : ""}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							disabled={attachMutation.isPending}
							onClick={() => {
								if (attachCandidate) void attachMutation.mutateAsync(attachCandidate.client.id);
							}}
						>
							{attachMutation.isPending ? "Attaching..." : "Attach client"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
