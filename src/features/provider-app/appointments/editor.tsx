import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { appointmentEditorOptionsFn, availableAppointmentDatesFn, createAppointmentFn, findAppointmentClientFn, rescheduleAppointmentFn } from "./functions";
import { createAppointmentFields, editAppointmentFields, type CreateAppointmentFormValues, type EditAppointmentFormValues } from "./form";
import { providerAppQueryKeys } from "../query-options";
import type { ClientRecord } from "../clients/server";
import type { AppointmentEditorOptions, AppointmentRecord } from "./server";
import { addDefaultValues, updateFormFields } from "#/components/form/helpers";
import { calendarDateInZone } from "#/features/osteopathy/calendar-date";
import type { AppointmentDateOption } from "./appointment-dates";
import { DEFAULT_APPOINTMENT_MINUTES, eligibleAppointmentOfferings } from "./offering-selection";
import { useProviderServiceParam } from "../use-provider-service-param";

/** The time of day in the provider's own time zone, as HH:mm. */
function formatTimeValue(value: Date, timezone: string) {
	const parts = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(value);
	const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "00";
	return `${part("hour")}:${part("minute")}`;
}


export function AppointmentEditor({ mode, appointment, client: knownClient, onSaved }: {
	mode: "create" | "edit";
	appointment?: AppointmentRecord;
	/** A client already chosen (from their profile), so the patient fields start filled in. */
	client?: { name: string; phone: string | null; email: string | null };
	onSaved: () => void;
}) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const [phone, setPhone] = useState(appointment?.patientPhone ?? knownClient?.phone ?? "");
	const [debouncedPhone, setDebouncedPhone] = useState("");
	const lookupClient = useServerFn(findAppointmentClientFn);
	const loadEditorOptions = useServerFn(appointmentEditorOptionsFn);
	const loadAvailableDates = useServerFn(availableAppointmentDatesFn);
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
	const [selectedLocationId, setSelectedLocationId] = useState(appointment?.locationId ?? "none");
	// null until the user changes the date; until then the appointment's own day (in the provider's zone) applies.
	const [pickedDate, setPickedDate] = useState<string | null>(null);
	const initialDate = appointment && options ? calendarDateInZone(new Date(appointment.startAt), options.timezone) : "";
	const dateValue = pickedDate ?? initialDate;
	const [selectedOfferingId, setSelectedOfferingId] = useState(appointment?.offeringId ?? "none");
	// The length on the form, so the times offered are the ones that fit it.
	const [selectedMinutes, setSelectedMinutes] = useState<number | undefined>(undefined);
	// How many fortnights of days are loaded; "Show later dates" adds one.
	const [datePages, setDatePages] = useState(1);
	const needsLocation = options?.locationMode === "multiple";
	const canListDates = selectedOfferingId !== "none" && (!needsLocation || selectedLocationId !== "none");
	// The days that have open times for this Offering and location, as on the public booking page.
	const { data: datesResult, isFetching: isLoadingDates, isError: datesFailed } = useQuery({
		queryKey: ["provider-app", "appointment-dates", selectedOfferingId, needsLocation ? selectedLocationId : "single", selectedMinutes ?? null, datePages, appointment?.id],
		queryFn: () => loadAvailableDates({
			data: {
				service,
				offeringId: selectedOfferingId,
				locationId: needsLocation ? selectedLocationId : undefined,
				appointmentId: appointment?.id,
				durationMinutes: selectedMinutes,
				pages: datePages,
			},
		}) as Promise<{ dates: AppointmentDateOption[]; hasMore: boolean }>,
		enabled: canListDates,
		// Keep the list on screen while a new length loads, so the chosen date is not cleared.
		placeholderData: (previous) => previous,
	});
	const availableDates = datesResult?.dates;
	const hasMoreDates = Boolean(datesResult?.hasMore);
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
		// Standard lengths, plus any length already in use, so a saved value always has a choice to match.
		const currentMinutes = appointment
			? Math.round((new Date(appointment.endAt).getTime() - new Date(appointment.startAt).getTime()) / 60_000) || DEFAULT_APPOINTMENT_MINUTES
			: DEFAULT_APPOINTMENT_MINUTES;
		const durationItems = [...new Set([15, 30, 45, 60, currentMinutes, ...eligibleOfferings.map((offering) => offering.durationMinutes)].filter((minutes) => minutes > 0))]
			.sort((a, b) => a - b)
			.map((minutes) => ({ value: String(minutes), label: `${minutes} minutes` }));
		// Choosing an Offering prefills the length from it (30 minutes when it has none); the provider can still edit it.
		const fieldsWithDuration = {
			...updateFormFields(fieldsWithOptions, ["durationMinutes"], "items", durationItems),
			offeringId: {
				...(fieldsWithOptions.offeringId as object),
				linked: ({ value }: { value: unknown }) => {
					const minutes = eligibleOfferings.find((offering) => offering.id === value)?.durationMinutes;
					return { path: "durationMinutes", value: String(minutes && minutes > 0 ? minutes : DEFAULT_APPOINTMENT_MINUTES) };
				},
			},
		} as unknown as typeof fieldsWithOptions;
		const dateItems = !canListDates
			? [{ value: "", label: selectedOfferingId === "none" ? "Choose an Offering first" : "Choose a Practice location first" }]
			: isLoadingDates && !availableDates
				? [{ value: "", label: "Loading open dates..." }]
				: datesFailed
					? [{ value: "", label: "Could not load open dates. Close and try again" }]
					: availableDates?.length
					? [{ value: "", label: "Choose a date" }, ...availableDates.map((date) => ({ value: date.value, label: date.label }))]
					: [{ value: "", label: "No open dates. Check your hours in Availability" }];
		const times = availableDates?.find((date) => date.value === dateValue)?.times;
		const timeItems = !dateValue || !canListDates
			? [{ value: "", label: "Choose a date first" }]
			: times?.length
				? [{ value: "", label: "Choose a start time" }, ...times.map((time) => ({ value: time, label: time }))]
				: [{ value: "", label: "No open times on this day" }];
		const fieldsWithDates = updateFormFields(fieldsWithDuration, ["date"], "items", dateItems);
		const fieldsWithTimes = updateFormFields(fieldsWithDates, ["startAt"], "items", timeItems);
		return mode === "edit"
			? addDefaultValues(fieldsWithTimes, {
				appointmentId: appointment?.id ?? "",
				date: initialDate,
				startAt: appointment && options ? formatTimeValue(new Date(appointment.startAt), options.timezone) : "",
				locationId: appointment?.locationId ?? "none",
				offeringId: appointment?.offeringId ?? "none",
				durationMinutes: String(currentMinutes),
			})
			: knownClient
				? addDefaultValues(fieldsWithTimes, { phone: knownClient.phone ?? "", name: knownClient.name, email: knownClient.email ?? "" })
				: fieldsWithTimes;
	}, [appointment, knownClient, availableDates, canListDates, datesFailed, dateValue, initialDate, isLoadingDates, mode, options, selectedLocationId]);

	async function handleSubmit(data: unknown) {
		if (mode === "edit") {
			if (!appointment) throw new Error("Appointment is required to edit an appointment.");
			if (!data || typeof data !== "object" || !("appointmentId" in data)) throw new Error("Appointment id is required to edit an appointment.");
			const values = data as EditAppointmentFormValues;
			await rescheduleAppointment.onSubmit({ service, ...values });
			return;
		}
		if (!data || typeof data !== "object" || !("phone" in data)) throw new Error("Patient phone is required to create an appointment.");
		const values = data as CreateAppointmentFormValues;
		await createAppointment.onSubmit({ service, ...values });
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
					const minutes = Number(values.durationMinutes);
					setSelectedMinutes(Number.isFinite(minutes) && minutes > 0 ? minutes : undefined);
					setPickedDate(typeof values.date === "string" ? values.date : "");
				}} onSubmit={handleSubmit} className="space-y-4">
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{mutation.error ? <p className="text-sm text-destructive">{mutation.error}</p> : null}
							{canListDates && availableDates?.length ? (
								<p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
									{hasMoreDates ? `Showing the next ${datePages * 14} days.` : "Showing every open day."}
									{hasMoreDates ? <Button type="button" size="sm" variant="ghost" onClick={() => setDatePages((pages) => pages + 1)} disabled={isLoadingDates}>Show later dates</Button> : null}
								</p>
							) : null}
							<Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : mode === "edit" ? "Save changes" : "Add appointment"}</Button>
						</>
					)}
				</Form>
			) : <p className="text-sm text-muted-foreground">Loading appointment options...</p>}
		</div>
	);
}
