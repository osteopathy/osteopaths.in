import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { updateProviderBookingFn } from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";
import { createAppointmentBookingFields } from "./form";
import { useProviderProfileSummary } from "./use-profile-summary";
import { toast } from "#/components/ui/toast";

export function AppointmentBookingPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const { data, isLoading, error, refetch } = useProviderProfileSummary(Boolean(session?.user));
	const { onSubmit, error: submitError, formErrors, isPending } = useFormServerMutation(
		updateProviderBookingFn,
		{
			onSuccess: async () => {
				toast.add({ title: "Appointment booking settings updated", type: "success" });
				await refetch();
			},
		},
	);
	const fields = useMemo(() => data ? createAppointmentBookingFields(data) : null, [data]);

	if (sessionLoading) return <main className="space-y-4">Loading appointment booking...</main>;

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage appointment booking.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">Sign in</Link>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Appointment booking</p>
				<h1 className="mt-1 text-xl font-semibold">Manage booking requests</h1>
				<p className="mt-1 text-sm text-muted-foreground">Choose how appointment requests are approved and where patients continue booking.</p>

				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load appointment booking settings."}</p> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading appointment booking...</p> : null}
				{fields ? (
					<Form key={data?.id} className="mt-4 space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await onSubmit(formData as Parameters<typeof onSubmit>[0]); }}>
						{(Render) => (
							<>
								<Render className="flex min-w-0 flex-col gap-5" />
								<Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save booking settings"}</Button>
							</>
						)}
					</Form>
				) : null}
			</section>
		</main>
	);
}
