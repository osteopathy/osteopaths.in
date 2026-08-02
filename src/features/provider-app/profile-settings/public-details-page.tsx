import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { updateProviderProfilePhotoFn, updateProviderPublicDetailsFn } from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";
import { createPublicDetailsFields } from "./form";
import { createProfilePhotoFields } from "./form";
import { useProviderProfileSummary } from "./use-profile-summary";
import { toast } from "#/components/ui/toast";

export function PublicDetailsPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const { data, isLoading, error, refetch } = useProviderProfileSummary(Boolean(session?.user));
	const { onSubmit, error: submitError, formErrors, isPending } = useFormServerMutation(
		updateProviderPublicDetailsFn,
		{
			onSuccess: async () => {
				toast.add({ title: "Public details updated", type: "success" });
				await refetch();
			},
		},
	);
	const { onSubmit: savePhoto, error: photoError, formErrors: photoFormErrors, isPending: isSavingPhoto } = useFormServerMutation(
		updateProviderProfilePhotoFn,
		{
			onSuccess: async () => {
				toast.add({ title: "Public profile and photo updated", type: "success" });
				await refetch();
			},
		},
	);
	const fields = useMemo(
		() => data ? createPublicDetailsFields(data) : null,
		[data],
	);
	const photoFields = useMemo(() => data ? createProfilePhotoFields(data.profilePhotoUrl) : null, [data]);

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
						<div className="flex flex-wrap items-center gap-3">
							<Link to="/osteopathy/location" className="text-sm font-semibold text-foreground underline underline-offset-4">
								Edit location
							</Link>
							<Link
								to="/$username"
								params={{ username: data.username }}
								target="_blank"
								className="text-sm font-semibold text-foreground underline underline-offset-4"
							>
								Visit public profile
							</Link>
						</div>
					) : null}
				</div>

				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}
				{photoError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{photoError}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your profile."}</p> : null}
				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading profile...</p> : null}
				{photoFields ? (
					<Form key={data?.profilePhotoUrl ?? "no-photo"} className="space-y-4 mt-4 rounded-xl border border-border p-3" fields={photoFields} errors={photoFormErrors ?? undefined} onSubmit={async (formData) => { await savePhoto(formData as { profilePhotoUrl?: string }); }}>
						{(Render) => <><Render /><Button type="submit" disabled={isSavingPhoto}>{isSavingPhoto ? "Saving..." : "Save profile photo"}</Button></>}
					</Form>
				) : null}
				{fields ? (
					<Form key={data?.id} className="mt-4 space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await onSubmit(formData as Parameters<typeof onSubmit>[0]); }}>
						{(Render) => (
							<>
								<Render className="grid min-w-0 gap-5 lg:grid-cols-2" />
								<Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save public details"}</Button>
							</>
						)}
					</Form>
				) : null}
			</section>
		</main>
	);
}
