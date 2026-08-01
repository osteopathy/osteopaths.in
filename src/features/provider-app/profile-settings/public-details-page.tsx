import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { updateProviderPublicDetailsFn } from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";
import { createPublicDetailsFields } from "./form";
import { useProviderProfileSummary } from "./use-profile-summary";

export function PublicDetailsPage({ settingsOnly = false }: { settingsOnly?: boolean }) {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const [notice, setNotice] = useState<string | null>(null);
	const { data, isLoading, error, refetch } = useProviderProfileSummary(Boolean(session?.user));
	const { onSubmit, error: submitError, formErrors, isPending } = useFormServerMutation(
		updateProviderPublicDetailsFn,
		{
			onSuccess: async () => {
				setNotice("Public details updated.");
				await refetch();
			},
		},
	);
	const fields = useMemo(
		() => data ? createPublicDetailsFields(data, { includeAvailability: !settingsOnly }) : null,
		[data, settingsOnly],
	);

	if (sessionLoading) {
		return <main className="space-y-4">Loading profile...</main>;
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to edit your public details.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">Sign in</Link>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Public Details</p>
				<div className="mt-1 flex flex-wrap items-center justify-between gap-3">
					<h1 className="text-xl font-semibold">Edit the profile patients see</h1>
					{data ? (
						<Link
							to="/$username"
							params={{ username: data.username }}
							target="_blank"
							className="text-sm font-semibold text-foreground underline underline-offset-4"
						>
							Visit public profile
						</Link>
					) : null}
				</div>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your profile."}</p> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading profile...</p> : null}
				{fields ? (
					<Form key={data?.id} className="mt-4 space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await onSubmit(formData as Parameters<typeof onSubmit>[0]); }}>
						{(Render) => (
							<>
								<Render className="grid min-w-0 gap-4 sm:grid-cols-2" />
								<Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save public details"}</Button>
							</>
						)}
					</Form>
				) : null}
			</section>
		</main>
	);
}
