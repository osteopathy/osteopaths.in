import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import {
	updateProviderProfilePhotoFn,
} from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";
import { createProfilePhotoFields } from "./form";
import { PublicDetailsPage } from "./public-details-page";
import { useProviderProfileSummary } from "./use-profile-summary";

export function SettingsPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const [notice, setNotice] = useState<string | null>(null);
	const [isSigningOut, setIsSigningOut] = useState(false);
	const { data, isLoading, error, refetch } = useProviderProfileSummary(Boolean(session?.user));
	const { onSubmit: savePhoto, error: photoError, formErrors, isPending } = useFormServerMutation(
		updateProviderProfilePhotoFn,
		{
			onSuccess: async () => {
				setNotice("Profile photo updated.");
				await refetch();
			},
		},
	);
	const photoFields = useMemo(() => data ? createProfilePhotoFields(data.profilePhotoUrl) : null, [data]);

	async function signOut() {
		setIsSigningOut(true);
		await authClient.signOut();
		window.location.assign("/sign-in");
	}

	if (sessionLoading) {
		return <main className="space-y-4">Loading settings...</main>;
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your profile and tabs.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">Sign in</Link>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<PublicDetailsPage settingsOnly />
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Profile & Settings</p>
				<h1 className="mt-1 text-xl font-semibold">Manage your provider account</h1>
				<p className="mt-1 text-sm text-muted-foreground">Update your profile and account preferences.</p>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{photoError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{photoError}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your profile."}</p> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading settings...</p> : null}
				{photoFields ? (
					<Form key={data?.profilePhotoUrl ?? "no-photo"} className="mt-4 space-y-4 rounded-xl border border-border p-3" fields={photoFields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await savePhoto(formData as { profilePhotoUrl?: string }); }}>
						{(Render) => <><Render /><Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save profile photo"}</Button></>}
					</Form>
				) : null}

				<div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
					<div>
						<p className="text-sm font-semibold">Account</p>
						<p className="text-sm text-muted-foreground">Sign out of this provider account.</p>
					</div>
					<Button type="button" variant="outline" onClick={() => void signOut()} disabled={isSigningOut}>
						{isSigningOut ? "Signing out..." : "Sign out"}
					</Button>
				</div>
			</section>
		</main>
	);
}
