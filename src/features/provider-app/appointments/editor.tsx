import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { appointmentEditorOptionsFn, availableAppointmentTimesFn, createAppointmentFn, findAppointmentClientFn, rescheduleAppointmentFn } from "./functions";
import { createAppointmentFields, editAppointmentFields, type CreateAppointmentFormValues, type EditAppointmentFormValues } from "./form";
import { providerAppQueryKeys } from "../query-options";
import type { ClientRecord } from "../clients/server";
import type { AppointmentEditorOptions, AppointmentRecord } from "./server";
import { addDefaultValues, updateFormFields } from "#/components/form/helpers";
import { eligibleAppointmentOfferings } from "./offering-selection";
import { useProviderServiceParam } from "../use-provider-service-param";

/** The time of day in the provider's own time zone, as HH:mm. */
function formatTimeValue(value: Date, timezone: string) {
	const parts = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(value);
	const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "00";
	return `${part("hour")}:${part("minute")}`;
}

/** The picked calendar day as YYYY-MM-DD, read in the browser's own zone. */
function formatDateValue(value: Date) {
	return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

/**
 * The date picker gives midnight in the browser's zone, which the server would
 * read as the previous day for anyone east of UTC. Midday on the same day is
 * the same calendar date in every zone.
 */
function atMidday(value: unknown) {
	if (!(value instanceof Date)) return value;
	const midday = new Date(value);
	midday.setHours(12, 0, 0, 0);
	return midday;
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
	const loadAvailableTimes = useServerFn(availableAppointmentTimesFn);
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
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(initialDate);
	const [selectedOfferingId, setSelectedOfferingId] = useState(appointment?.offeringId ?? "none");
	const dateValue = selectedDate ? formatDateValue(selectedDate) : "";
	const needsLocation = options?.locationMode === "multiple";
	const canListTimes = Boolean(dateValue) && selectedOfferingId !== "none" && (!needsLocation || selectedLocationId !== "none");
	const { data: availableTimes, isFetching: isLoadingTimes } = useQuery({
		queryKey: ["provider-app", "appointment-times", dateValue, selectedOfferingId, needsLocation ? selectedLocationId : "single", appointment?.id],
		queryFn: () => loadAvailableTimes({
			data: {
				service,
				date: dateValue,
				offeringId: selectedOfferingId,
				locationId: needsLocation ? selectedLocationId : undefined,
				appointmentId: appointment?.id,
			},
		}) as Promise<string[]>,
		enabled: canListTimes,
	});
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
		const timeItems = !canListTimes
			? [{ value: "", label: "Choose a date and Offering first" }]
			: isLoadingTimes && !availableTimes
				? [{ value: "", label: "Loading open times..." }]
				: availableTimes?.length
					? [{ value: "", label: "Choose a start time" }, ...availableTimes.map((time) => ({ value: time, label: time }))]
					: [{ value: "", label: "No open times on this day" }];
		const fieldsWithTimes = updateFormFields(fieldsWithOptions, ["startAt"], "items", timeItems);
		return mode === "edit"
			? addDefaultValues(fieldsWithTimes, {
				appointmentId: appointment?.id ?? "",
				date: initialDate,
				startAt: appointment && options ? formatTimeValue(new Date(appointment.startAt), options.timezone) : "",
				locationId: appointment?.locationId ?? "none",
				offeringId: appointment?.offeringId ?? "none",
			})
			: fieldsWithTimes;
	}, [appointment, availableTimes, canListTimes, initialDate, isLoadingTimes, mode, options, selectedLocationId]);

	async function handleSubmit(data: unknown) {
		if (mode === "edit") {
			if (!appointment) throw new Error("Appointment is required to edit an appointment.");
			if (!data || typeof data !== "object" || !("appointmentId" in data)) throw new Error("Appointment id is required to edit an appointment.");
			const values = data as EditAppointmentFormValues;
			await rescheduleAppointment.onSubmit({ service, ...values, date: atMidday(values.date) as Date });
			return;
		}
		if (!data || typeof data !== "object" || !("phone" in data)) throw new Error("Patient phone is required to create an appointment.");
		const values = data as CreateAppointmentFormValues;
		await createAppointment.onSubmit({ service, ...values, date: atMidday(values.date) as Date });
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
					setSelectedOfferingId(String(values.offeringId ?? "none"));
					setSelectedDate(values.date instanceof Date ? values.date : undefined);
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
