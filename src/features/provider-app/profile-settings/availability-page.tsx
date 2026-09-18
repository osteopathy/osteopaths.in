import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { updateProviderAvailabilityFn } from "#/features/osteopathy/provider-profile.functions";
import { providerLocationSettingsQueryOptions } from "#/features/provider-app/query-options";
import { createAvailabilityFields } from "./form";
import { normalizeAvailabilityFormValues } from "./availability-form";
import { useProviderProfileSummary } from "./use-profile-summary";
import { toast } from "#/components/ui/toast";
import { useProviderServiceParam } from "../use-provider-service-param";

export function AvailabilityPage() {
	const service = useProviderServiceParam();
	const { data, isLoading, isFetching, error, refetch, invalidate } = useProviderProfileSummary(true);
	const scheduleQuery = useQuery(providerLocationSettingsQueryOptions(service));
	const { onSubmit, error: submitError, formErrors, isPending } = useFormServerMutation(
		updateProviderAvailabilityFn,
		{
			onSuccess: async () => {
				toast.add({ title: "Availability updated", type: "success" });
				await Promise.all([invalidate(), scheduleQuery.refetch()]);
			},
		},
	);
	const fields = useMemo(
		() => data && scheduleQuery.data ? createAvailabilityFields(data, scheduleQuery.data) : null,
		[data, scheduleQuery.data],
	);
	const primaryLocationId = scheduleQuery.data?.locations.find((location) => location.isPrimary && location.isActive)?.id;
	const loading = isLoading || scheduleQuery.isLoading;
	const loadError = error ?? scheduleQuery.error;

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Availability</p>
				<h1 className="mt-1 text-xl font-semibold">Set your availability</h1>
				<p className="mt-1 text-sm text-muted-foreground">Choose the timezone, hours, and days when patients can request appointments.</p>

				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}
				{loadError ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>{loadError instanceof Error ? loadError.message : "Unable to load your availability."}</span><Button type="button" size="sm" variant="outline" onClick={() => void Promise.all([refetch(), scheduleQuery.refetch()])}>Retry</Button></div> : null}

				{loading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading availability...</p> : null}
				{isFetching && !isLoading ? <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">Updating availability...</p> : null}
				{fields ? (
					<Form key={JSON.stringify({
						providerId: data?.id,
						mode: scheduleQuery.data?.mode,
						weeklyWindows: scheduleQuery.data?.weeklyWindows,
						dateOverrides: scheduleQuery.data?.dateOverrides,
					})} className="mt-4 space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => {
						await onSubmit({ service, ...normalizeAvailabilityFormValues(formData, primaryLocationId) });
					}}>
						{(Render) => (
							<>
								<Render className="flex min-w-0 flex-col gap-5" />
								<Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save availability"}</Button>
							</>
						)}
					</Form>
				) : null}
			</section>
		</main>
	);
}
