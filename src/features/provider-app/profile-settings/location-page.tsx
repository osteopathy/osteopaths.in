import { useMemo } from "react";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { updateProviderLocationFn } from "#/features/osteopathy/provider-profile.functions";
import { createLocationFields } from "./form";
import { useProviderProfileSummary } from "./use-profile-summary";
import { toast } from "#/components/ui/toast";
import { useProviderServiceParam } from "../use-provider-service-param";

export function LocationPage() {
	const service = useProviderServiceParam();
	const { data, isLoading, isFetching, error, refetch, invalidate } = useProviderProfileSummary(true);
	const { onSubmit, error: submitError, formErrors, isPending } = useFormServerMutation(
		updateProviderLocationFn,
		{
			onSuccess: async () => {
				toast.add({ title: "Location updated", type: "success" });
				await invalidate();
			},
		},
	);
	const fields = useMemo(() => data ? createLocationFields(data) : null, [data]);

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Location</p>
				<h1 className="mt-1 text-xl font-semibold">Manage your clinic address</h1>
				<p className="mt-1 text-sm text-muted-foreground">This address appears on your public profile and helps patients find you.</p>

				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}
				{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load your location."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading location...</p> : null}
				{isFetching && !isLoading ? <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">Updating location...</p> : null}
				{fields ? (
					<Form key={data?.id} className="mt-4 space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await onSubmit({ service, ...formData }); }}>
						{(Render) => (
							<>
								<Render className="flex min-w-0 flex-col gap-5" />
								<Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save location"}</Button>
							</>
						)}
					</Form>
				) : null}
			</section>
		</main>
	);
}
