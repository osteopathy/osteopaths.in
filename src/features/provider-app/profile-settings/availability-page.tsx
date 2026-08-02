import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { updateProviderAvailabilityFn } from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";
import { createAvailabilityFields } from "./form";
import { useProviderProfileSummary } from "./use-profile-summary";
import { toast } from "#/components/ui/toast";

export function AvailabilityPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const { data, isLoading, error, refetch } = useProviderProfileSummary(Boolean(session?.user));
	const { onSubmit, error: submitError, formErrors, isPending } = useFormServerMutation(
		updateProviderAvailabilityFn,
		{
			onSuccess: async () => {
				toast.add({ title: "Availability updated", type: "success" });
				await refetch();
			},
		},
	);
	const fields = useMemo(() => data ? createAvailabilityFields(data) : null, [data]);

	if (sessionLoading) {
		return <main className="space-y-4">Loading availability...</main>;
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your availability.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">Sign in</Link>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Availability</p>
				<h1 className="mt-1 text-xl font-semibold">Set your weekly hours</h1>
				<p className="mt-1 text-sm text-muted-foreground">Choose the timezone, hours, and days when patients can request appointments.</p>

				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your availability."}</p> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading availability...</p> : null}
				{fields ? (
					<Form key={data?.id} className="mt-4 space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => {
						const values = formData as Record<string, any>;
						const simple = values.simpleAvailability?.gp ?? {};
						const weeklyHours = values.availabilityMode === "simple"
							? (values.simpleAvailability?.workingDays ?? []).map((weekday: string) => ({ weekday, startTime: simple.opensAt, endTime: simple.closesAt }))
							: Object.entries(values.weekly ?? {}).flatMap(([weekday, slots]) => (Array.isArray(slots) ? slots : []).map((slot) => {
								const timing = (slot as Record<string, unknown>).gp as Record<string, unknown> | undefined;
								return { weekday: weekday.slice(0, 3), startTime: String(timing?.startTime ?? ""), endTime: String(timing?.endTime ?? "") };
							}));
						await onSubmit({
							availabilityMode: values.availabilityMode,
							timezone: values.timezone,
							opensAt: simple.opensAt,
							closesAt: simple.closesAt,
							workingDays: values.simpleAvailability?.workingDays ?? [],
							weeklyHours,
						});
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
