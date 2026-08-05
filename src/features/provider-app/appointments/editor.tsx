import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { FieldLabel } from "#/components/ui/field";
import { createAppointmentFn, findAppointmentClientFn, rescheduleAppointmentFn } from "./functions";
import { appointmentFields, appointmentTimeItems, type AppointmentFormValues } from "./form";
import { offeringsQueryOptions, providerAppQueryKeys } from "../query-options";
import type { ClientRecord } from "../clients/server";
import type { AppointmentRecord } from "./server";
import type { FieldRecord } from "#/components/form/config";

function normalizePhone(phone: string) {
	return phone.replace(/\D/g, "");
}

function formatDateValue(value: Date | undefined) {
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		const year = value.getFullYear();
		const month = String(value.getMonth() + 1).padStart(2, "0");
		const day = String(value.getDate()).padStart(2, "0");
		return `${year}-${month}-${day}`;
	}

	return "";
}

function formatTimeValue(value: Date) {
	return `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}`;
}

export function AppointmentEditor({ mode, appointment, onSaved }: {
	mode: "create" | "edit";
	appointment?: AppointmentRecord;
	onSaved: () => void;
}) {
	const queryClient = useQueryClient();
	const [phone, setPhone] = useState(appointment?.patientPhone ?? "");
	const [debouncedPhone, setDebouncedPhone] = useState("");
	const lookupClient = useServerFn(findAppointmentClientFn);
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

	const normalizedPhone = normalizePhone(debouncedPhone);
	const { data: client, isFetching: isLookingUp } = useQuery<ClientRecord | null>({
		queryKey: ["provider-app", "appointment-client", normalizedPhone],
		queryFn: () => lookupClient({ data: { phone: debouncedPhone } }) as Promise<ClientRecord | null>,
		enabled: mode === "create" && normalizedPhone.length >= 7,
	});
	const { data: offerings = [], isLoading: isLoadingOfferings } = useQuery(offeringsQueryOptions());
	const initialDate = appointment ? new Date(appointment.startAt) : undefined;
	const fields = useMemo(() => ({
		...appointmentFields,
		mode: { ...appointmentFields.mode, defaultValue: mode },
		date: { ...appointmentFields.date, defaultValue: initialDate },
		time: {
			...appointmentFields.time,
			startAt: { ...appointmentFields.time.startAt, items: appointmentTimeItems, defaultValue: appointment ? formatTimeValue(new Date(appointment.startAt)) : "09:00" },
			endAt: { ...appointmentFields.time.endAt, items: appointmentTimeItems, defaultValue: appointment ? formatTimeValue(new Date(appointment.endAt)) : "09:30" },
		},
		offeringId: {
			...appointmentFields.offeringId,
			items: [{ value: "none", label: "No offering" }, ...offerings.map((offering) => ({ value: offering.id, label: offering.name }))],
		},
	} satisfies FieldRecord), [appointment, initialDate, mode, offerings]);

	async function handleSubmit(data: AppointmentFormValues) {
		const date = formatDateValue(data.date);
		const startTimestamp = `${date}T${data.startAt}:00`;
		const endTimestamp = `${date}T${data.endAt}:00`;
		if (mode === "edit") {
			if (!appointment) throw new Error("Appointment is required to edit an appointment.");
			await rescheduleAppointment.onSubmit({ appointmentId: appointment.id, startAt: startTimestamp, endAt: endTimestamp });
			return;
		}
		if (normalizePhone(phone).length < 7) {
			throw new Error("Enter a valid patient phone number.");
		}
		await createAppointment.onSubmit({
			name: data.name ?? "",
			email: data.email ?? "",
			phone,
			startAt: startTimestamp,
			endAt: endTimestamp,
			offeringId: data.offeringId === "none" ? undefined : data.offeringId,
			notes: data.notes,
		});
	}

	const mutation = mode === "edit" ? rescheduleAppointment : createAppointment;

	return (
		<div className="space-y-4">
			{mode === "create" ? <div className="space-y-1">
				<FieldLabel htmlFor="appointment-phone">Patient phone *</FieldLabel>
				<Input id="appointment-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 90000 00000" />
			</div> : <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"><p className="font-semibold">{appointment?.patientName}</p><p className="text-muted-foreground">{appointment?.patientPhone}</p></div>}
			{mode === "create" && isLookingUp ? <p className="text-xs text-muted-foreground">Looking for a matching client...</p> : null}
			{mode === "create" && client ? (
				<div className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
					<p className="font-semibold">Existing client found: {client.name}</p>
					<p>{client.email || "No email saved"} · This appointment will attach automatically.</p>
				</div>
			) : null}
			{!isLoadingOfferings ? (
				<Form fields={fields} errors={mutation.formErrors ?? undefined} onSubmit={handleSubmit} className="space-y-4">
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{mutation.error ? <p className="text-sm text-destructive">{mutation.error}</p> : null}
							<Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : mode === "edit" ? "Save changes" : "Add appointment"}</Button>
						</>
					)}
				</Form>
			) : <p className="text-sm text-muted-foreground">Loading offerings...</p>}
		</div>
	);
}
