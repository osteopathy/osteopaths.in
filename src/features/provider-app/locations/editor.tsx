import { useMemo } from "react";
import Form from "#/components/form";
import { addDefaultValues } from "#/components/form/helpers";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { providerAppQueryKeys } from "../query-options";
import { savePracticeLocationFn } from "./functions";
import { practiceLocationFields, type PracticeLocationFormValues } from "./form";
import type { PracticeLocation } from "./types";
import { useQueryClient } from "@tanstack/react-query";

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
	const queryClient = useQueryClient();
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

	return (
		<Form
			fields={offeringFields}
			errors={mutation.formErrors || undefined}
			onSubmit={async (data) => {
				await mutation.onSubmit(data as PracticeLocationFormValues);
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
	);
}
