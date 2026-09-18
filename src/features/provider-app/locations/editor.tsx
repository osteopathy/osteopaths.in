import { useMemo, useState } from "react";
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
import { providerAppQueryKeys } from "../query-options";
import { savePracticeLocationFn } from "./functions";
import { practiceLocationFields, type PracticeLocationFormValues } from "./form";
import type { PracticeLocation } from "./types";
import { useQueryClient } from "@tanstack/react-query";
import { requiresBookingConfigurationPauseConfirmation } from "./booking-lifecycle";
import { useProviderServiceParam } from "../use-provider-service-param";

export function PracticeLocationEditor({
	location,
	offerings,
	onSaved,
	onCancel,
	submitLabel,
}: {
	location?: PracticeLocation;
	offerings: { id: string; name: string }[];
	onSaved: () => void;
	onCancel: () => void;
	submitLabel?: string;
}) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const [pendingBookingConfiguration, setPendingBookingConfiguration] = useState<PracticeLocationFormValues | null>(null);
	const fields = useMemo(() => addDefaultValues(practiceLocationFields, {
		id: location?.id ?? "",
		name: location?.name ?? "",
		street: location?.street ?? "",
		city: location?.city ?? "",
		state: location?.state ?? "",
		postalCode: location?.postalCode ?? "",
		country: location?.country ?? "India",
		supportPhone: location?.supportPhone ?? "",
		googleMapLink: location?.googleMapLink ?? "",
		enabledOfferingIds: location?.enabledOfferingIds ?? [],
	}), [location]);
	const offeringFields = useMemo(() => ({
		...fields,
		enabledOfferingIds: {
			...fields.enabledOfferingIds,
			items: offerings.map((offering) => ({ label: offering.name, value: offering.id })),
		},
	}), [fields, offerings]);
	const mutation = useFormServerMutation(savePracticeLocationFn, {
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.locations }),
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.profileSummary }),
			]);
			onSaved();
		},
	});
	const save = async (data: PracticeLocationFormValues) => {
		await mutation.onSubmit({ service, ...data });
	};
	const requiresBookingPauseConfirmation = (data: PracticeLocationFormValues) =>
		Boolean(location && requiresBookingConfigurationPauseConfirmation(
			location.enabledOfferingIds,
			data.enabledOfferingIds,
		));

	return (
		<>
			<Form
				fields={offeringFields}
				errors={mutation.formErrors || undefined}
				onSubmit={async (data) => {
					const values = data as PracticeLocationFormValues;
					if (requiresBookingPauseConfirmation(values)) {
						setPendingBookingConfiguration(values);
						return;
					}
					await save(values);
				}}
				className="space-y-4"
			>
				{(Render) => (
					<>
						<Render path="id" />
						<Render className="grid gap-3 sm:grid-cols-2" />
						{mutation.error ? <p className="text-sm text-destructive" role="alert">{mutation.error}</p> : null}
						<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
							{submitLabel ? null : <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
							<Button type="submit" disabled={mutation.isPending}>
								{mutation.isPending ? "Saving..." : submitLabel ?? (location ? "Save location" : "Add location")}
							</Button>
						</div>
					</>
				)}
			</Form>
			<AlertDialog open={Boolean(pendingBookingConfiguration)} onOpenChange={(open) => {
				if (!open) setPendingBookingConfiguration(null);
			}}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Make public booking unavailable at this location?</AlertDialogTitle>
						<AlertDialogDescription>Removing the last enabled Offering means clients cannot request appointments at this Practice location until you enable an Offering again.</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Keep an Offering enabled</AlertDialogCancel>
						<AlertDialogAction onClick={() => {
							if (pendingBookingConfiguration) void save(pendingBookingConfiguration);
						}}>Save and make unavailable</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
