import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { appointmentEditorOptionsFn, createAppointmentFn, findAppointmentClientFn, rescheduleAppointmentFn } from "./functions";
import { createAppointmentFields, editAppointmentFields, type CreateAppointmentFormValues, type EditAppointmentFormValues } from "./form";
import { providerAppQueryKeys } from "../query-options";
import type { ClientRecord } from "../clients/server";
import type { AppointmentEditorOptions, AppointmentRecord } from "./server";
import { addDefaultValues, updateFormFields } from "#/components/form/helpers";
import { eligibleAppointmentOfferings } from "./offering-selection";
import { useProviderServiceParam } from "../use-provider-service-param";

function formatTimeValue(value: Date) {
	return `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}`;
}

export function AppointmentEditor({ mode, appointment, onSaved }: {
	mode: "create" | "edit";
	appointment?: AppointmentRecord;
	onSaved: () => void;
}) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const [phone, setPhone] = useState(appointment?.patientPhone ?? "");
	const [debouncedPhone, setDebouncedPhone] = useState("");
	const lookupClient = useServerFn(findAppointmentClientFn);
	const loadEditorOptions = useServerFn(appointmentEditorOptionsFn);
	const createAppointment = useFormServerMutation(createAppointmentFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments });
			onSaved();
		},
	});
	const rescheduleAppointment = useFormServerMutation(rescheduleAppointmentFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.appointments });
			onSaved();
		},
	});

	useEffect(() => {
		const timeout = window.setTimeout(() => setDebouncedPhone(phone), 350);
		return () => window.clearTimeout(timeout);
	}, [phone]);

	const { data: client, isFetching: isLookingUp } = useQuery<ClientRecord | null>({
		queryKey: ["provider-app", "appointment-client", debouncedPhone],
		queryFn: () => lookupClient({ data: { service, phone: debouncedPhone } }) as Promise<ClientRecord | null>,
		enabled: mode === "create" && debouncedPhone.length >= 7,
	});
	const { data: options, isLoading: isLoadingOptions } = useQuery({
		queryKey: ["provider-app", "appointment-editor-options", appointment?.id],
		queryFn: () => loadEditorOptions({ data: { service, appointmentId: appointment?.id } }) as Promise<AppointmentEditorOptions>,
	});
	const initialDate = appointment ? new Date(appointment.startAt) : undefined;
	const [selectedLocationId, setSelectedLocationId] = useState(appointment?.locationId ?? "none");
	const fields = useMemo(() => {
		const locationItems = [{ value: "none", label: "Select a location" }, ...(options?.locations ?? []).map((location) => ({ value: location.id, label: location.name }))];
		const eligibleOfferings = eligibleAppointmentOfferings(
			options?.offerings ?? [],
			options?.locationMode ?? "single",
			selectedLocationId,
		);
		const baseFields = mode === "edit" ? editAppointmentFields : createAppointmentFields;
		// A provider on Single location mode has one Practice location, which the server uses on its own, so there is nothing to choose.
		const fieldsWithLocation = options?.locationMode === "single"
			? ({ ...baseFields, locationId: { type: "hidden", defaultValue: "none" } } as unknown as typeof baseFields)
			: updateFormFields(baseFields, ["locationId"], "items", locationItems);
		const fieldsWithOptions = updateFormFields(
			fieldsWithLocation,
			["offeringId"],
			"items",
			[{ value: "none", label: "Select an Offering" }, ...eligibleOfferings.map((offering) => ({ value: offering.id, label: `${offering.name} (${offering.durationMinutes} min)` }))],
		);
		return mode === "edit"
			? addDefaultValues(fieldsWithOptions, {
				appointmentId: appointment?.id ?? "",
				date: initialDate,
				startAt: appointment ? formatTimeValue(new Date(appointment.startAt)) : "09:00",
				locationId: appointment?.locationId ?? "none",
				offeringId: appointment?.offeringId ?? "none",
			})
			: fieldsWithOptions;
	}, [appointment, initialDate, mode, options, selectedLocationId]);

	async function handleSubmit(data: unknown) {
		if (mode === "edit") {
			if (!appointment) throw new Error("Appointment is required to edit an appointment.");
			if (!data || typeof data !== "object" || !("appointmentId" in data)) throw new Error("Appointment id is required to edit an appointment.");
			await rescheduleAppointment.onSubmit({ service, ...(data as EditAppointmentFormValues) });
			return;
		}
		if (!data || typeof data !== "object" || !("phone" in data)) throw new Error("Patient phone is required to create an appointment.");
		await createAppointment.onSubmit({ service, ...(data as CreateAppointmentFormValues) });
	}

	const mutation = mode === "edit" ? rescheduleAppointment : createAppointment;

	return (
		<div className="space-y-4">
			{mode === "edit" ? <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"><p className="font-semibold">{appointment?.patientName}</p><p className="text-muted-foreground">{appointment?.patientPhone}</p></div> : null}
			{mode === "create" && isLookingUp ? <p className="text-xs text-muted-foreground">Looking for a matching client...</p> : null}
			{mode === "create" && client ? (
				<div className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
					<p className="font-semibold">Existing client found: {client.name}</p>
					<p>{client.email || "No email saved"} · This appointment will attach automatically.</p>
				</div>
			) : null}
			{!isLoadingOptions ? (
				<Form fields={fields} errors={mutation.formErrors ?? undefined} onValuesChange={(values) => {
					setPhone(String(values.phone ?? ""));
					setSelectedLocationId(String(values.locationId ?? "none"));
				}} onSubmit={handleSubmit} className="space-y-4">
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{mutation.error ? <p className="text-sm text-destructive">{mutation.error}</p> : null}
							<Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : mode === "edit" ? "Save changes" : "Add appointment"}</Button>
						</>
					)}
				</Form>
			) : <p className="text-sm text-muted-foreground">Loading appointment options...</p>}
		</div>
	);
}
