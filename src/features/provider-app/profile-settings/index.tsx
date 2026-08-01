import { Link } from "@tanstack/react-router";
import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import Form from "#/components/form";
import type { FormErrors } from "#/components/form/validator";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import {
	DEFAULT_PROVIDER_APP_TABS,
	normalizeProviderAppTabs,
	readProviderAppTabs,
	writeProviderAppTabs,
} from "../navigation";
import type { ProviderAppModule } from "../types";
import {
	updateProviderProfilePhotoFn,
} from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";
import { createNavigationPreferenceFields, createProfilePhotoFields } from "./form";
import { PublicDetailsPage } from "./public-details-page";
import { useProviderProfileSummary } from "./use-profile-summary";

export function SettingsPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const [notice, setNotice] = useState<string | null>(null);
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
	const storedTabs = session?.user ? readProviderAppTabs(session.user.id) : DEFAULT_PROVIDER_APP_TABS;
	const photoFields = useMemo(() => data ? createProfilePhotoFields(data.profilePhotoUrl) : null, [data]);
	const navigationFields = useMemo(() => createNavigationPreferenceFields(storedTabs), [session?.user?.id]);

	async function saveNavigation(data: Record<string, unknown>, setErrors: Dispatch<SetStateAction<FormErrors>>) {
		const requested = [data.tab1, data.tab2, data.tab3] as ProviderAppModule[];
		if (new Set(requested).size !== 3) {
			setErrors({
				tab1: "Choose three distinct modules.",
				tab2: "Choose three distinct modules.",
				tab3: "Choose three distinct modules.",
			});
			return;
		}
		if (!session?.user) return;
		writeProviderAppTabs(session.user.id, normalizeProviderAppTabs(requested));
		setNotice("Bottom bar updated on this device.");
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
				<h1 className="mt-1 text-xl font-semibold">Customize your workspace</h1>
				<p className="mt-1 text-sm text-muted-foreground">Update your profile photo and choose the three modules shown in the bottom bar.</p>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{photoError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{photoError}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your profile."}</p> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading settings...</p> : null}
				{photoFields ? (
					<Form key={data?.profilePhotoUrl ?? "no-photo"} className="mt-4 space-y-4 rounded-xl border border-border p-3" fields={photoFields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await savePhoto(formData as { profilePhotoUrl?: string }); }}>
						{(Render) => <><Render /><Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save profile photo"}</Button></>}
					</Form>
				) : null}

				<Form className="mt-4 space-y-4 rounded-xl border border-border p-3" fields={navigationFields} onSubmit={saveNavigation}>
					{(Render) => <><p className="text-sm font-semibold">Bottom bar tabs</p><Render className="grid gap-3" /><Button type="submit">Save tabs</Button></>}
				</Form>
			</section>
		</main>
	);
}
