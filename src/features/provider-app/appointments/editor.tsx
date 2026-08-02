import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { FieldLabel } from "#/components/ui/field";
import { createAppointmentFn, findAppointmentClientFn } from "./functions";
import { createAppointmentFields } from "./form";
import { listOfferingsFn } from "../offerings/functions";
import type { ClientRecord } from "../clients/server";

const APPOINTMENTS_QUERY_KEY = ["provider-app", "appointments"] as const;

function normalizePhone(phone: string) {
	return phone.replace(/\D/g, "");
}

function formatDateValue(value: unknown) {
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		const year = value.getFullYear();
		const month = String(value.getMonth() + 1).padStart(2, "0");
		const day = String(value.getDate()).padStart(2, "0");
		return `${year}-${month}-${day}`;
	}

	const dateValue = String(value ?? "").trim();
	return dateValue.slice(0, 10);
}

export function AppointmentEditor({ onSaved }: { onSaved: () => void }) {
	const queryClient = useQueryClient();
	const [phone, setPhone] = useState("");
	const [debouncedPhone, setDebouncedPhone] = useState("");
	const lookupClient = useServerFn(findAppointmentClientFn);
	const listOfferings = useServerFn(listOfferingsFn);
	const createAppointment = useFormServerMutation(createAppointmentFn, {
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: APPOINTMENTS_QUERY_KEY });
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
		enabled: normalizedPhone.length >= 7,
	});
	const { data: offerings = [], isLoading: isLoadingOfferings } = useQuery({
		queryKey: ["provider-app", "offerings"],
		queryFn: () => listOfferings() as Promise<Awaited<ReturnType<typeof listOfferings>>>,
	});
	const fields = useMemo(() => createAppointmentFields(offerings), [offerings]);

	async function handleSubmit(data: Record<string, unknown>) {
		if (normalizePhone(phone).length < 7) {
			throw new Error("Enter a valid patient phone number.");
		}
		const startAt = data.startAt as { date?: unknown; time?: unknown } | undefined;
		const endAt = data.endAt as { date?: unknown; time?: unknown } | undefined;
		await createAppointment.onSubmit({
			name: String(data.name ?? ""),
			email: String(data.email ?? ""),
			phone,
			startAt: `${formatDateValue(startAt?.date)}T${String(startAt?.time ?? "")}:00`,
			endAt: `${formatDateValue(endAt?.date)}T${String(endAt?.time ?? "")}:00`,
			offeringId: data.offeringId === "none" ? undefined : String(data.offeringId ?? ""),
			notes: String(data.notes ?? ""),
		});
	}

	return (
		<div className="space-y-4">
			<div className="space-y-1">
				<FieldLabel htmlFor="appointment-phone">Patient phone *</FieldLabel>
				<Input id="appointment-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 90000 00000" />
			</div>
			{isLookingUp ? <p className="text-xs text-muted-foreground">Looking for a matching client...</p> : null}
			{client ? (
				<div className="rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
					<p className="font-semibold">Existing client found: {client.name}</p>
					<p>{client.email || "No email saved"} · This appointment will attach automatically.</p>
				</div>
			) : null}
			{!isLoadingOfferings ? (
				<Form fields={fields} errors={createAppointment.formErrors ?? undefined} onSubmit={handleSubmit} className="space-y-4">
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{createAppointment.error ? <p className="text-sm text-destructive">{createAppointment.error}</p> : null}
							<Button type="submit" disabled={createAppointment.isPending}>{createAppointment.isPending ? "Saving..." : "Add appointment"}</Button>
						</>
					)}
				</Form>
			) : <p className="text-sm text-muted-foreground">Loading offerings...</p>}
		</div>
	);
}
