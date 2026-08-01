import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { UploadThingUpload } from "#/components/file/UploadThingUpload";
import {
	PROVIDER_APP_MODULE_META,
	PROVIDER_APP_MODULES,
} from "#/components/provider-app/bottom-app-bar";
import {
	DEFAULT_PROVIDER_APP_TABS,
	getProviderAppTabChoices,
	providerAppStorageKey,
	readProviderAppTabs,
	writeProviderAppTabs,
} from "#/features/provider-app/navigation";
import type { ProviderAppModule, ProviderAppPreference } from "#/features/provider-app/types";
import {
	getMyOsteopathProfileFn,
	updateMyOsteopathProfileFn,
} from "#/features/osteopathy/provider-profile.functions";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/app/settings")({
	component: SettingsPage,
});

function SettingsPage() {
	const { data: session, isPending: sessionLoading } = authClient.useSession();
	const getProfile = useServerFn(getMyOsteopathProfileFn);
	const updateProfile = useServerFn(updateMyOsteopathProfileFn);
	const [notice, setNotice] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [selectedTabs, setSelectedTabs] = useState<ProviderAppPreference>(DEFAULT_PROVIDER_APP_TABS);

	const {
		data,
		isLoading,
		error,
		refetch,
	} = useQuery({
		queryKey: ["osteopaths", "my-profile", "settings"],
		queryFn: () => getProfile(),
		enabled: Boolean(session?.user),
	});

	const [form, setForm] = useState({
		username: "",
		placeName: "",
		description: "",
		profilePhotoUrl: "",
		street: "",
		city: "",
		state: "",
		postalCode: "",
		country: "",
		supportPhone: "",
		supportEmail: "",
		yearsOfExperience: "0",
		bookingLink: "",
		googleMapLink: "",
		timezone: "",
		opensAt: "09:00",
		closesAt: "17:00",
		workingDays: [] as string[],
	});

	useEffect(() => {
		if (!data?.provider) return;
		setForm({
			username: data.provider.username || "",
			placeName: data.provider.placeName || "",
			description: data.provider.description || "",
			profilePhotoUrl: data.provider.profilePhotoUrl || "",
			street: data.provider.street || "",
			city: data.provider.city || "",
			state: data.provider.state || "",
			postalCode: data.provider.postalCode || "",
			country: data.provider.country || "",
			supportPhone: data.provider.supportPhone || "",
			supportEmail: data.provider.supportEmail || "",
			yearsOfExperience: String(data.provider.yearsOfExperience ?? 0),
			bookingLink: data.provider.bookingLink || "",
			googleMapLink: data.provider.googleMapLink || "",
			timezone: data.provider.timezone || "",
			opensAt: data.provider.opensAt || "09:00",
			closesAt: data.provider.closesAt || "17:00",
			workingDays: data.provider.workingDays || [],
		});
	}, [data?.provider]);

	useEffect(() => {
		if (!session?.user) return;
		setSelectedTabs(readProviderAppTabs(session.user.id));
	}, [session?.user?.id]);

	const mutation = useMutation({
		mutationFn: async () => {
			setNotice(null);
			setErrorMessage(null);
			const result = await updateProfile({
				data: {
					...form,
					yearsOfExperience: Number(form.yearsOfExperience || "0"),
				},
			});
			return result;
		},
		onSuccess: async () => {
			setNotice("Profile updated.");
			await refetch();
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to save your profile settings.");
		},
	});

	const tabOptions = useMemo(() => {
		return selectedTabs.map((_, index) =>
			getProviderAppTabChoices(selectedTabs.filter((_, slotIndex) => slotIndex !== index), selectedTabs[index]),
		);
	}, [selectedTabs]);

	function updateTab(index: number, module: ProviderAppModule) {
		const nextTabs = [...selectedTabs] as ProviderAppPreference;
		nextTabs[index] = module;
		setSelectedTabs(nextTabs);
		if (session?.user) {
			writeProviderAppTabs(session.user.id, nextTabs);
		}
	}

	if (sessionLoading) {
		return <main className="space-y-4">Loading settings...</main>;
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4">
				<h1 className="text-lg font-semibold">Sign in required</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your profile and tabs.</p>
				<Link to="/sign-in" className="text-sm font-semibold underline">
					Sign in
				</Link>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Profile & Settings</p>
				<h1 className="mt-1 text-xl font-semibold">Customize your workspace</h1>
				<p className="mt-1 text-sm text-muted-foreground">Update your profile photo and choose the three modules shown in the bottom bar.</p>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{errorMessage ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load your profile."}</p> : null}

				<div className="mt-4 rounded-xl border border-border p-3">
					<label className="text-sm font-medium">Profile photo</label>
					<div className="mt-2">
						<UploadThingUpload
							endpoint="photo"
							kind="image"
							label="Upload profile photo"
							value={form.profilePhotoUrl}
							onValueChange={(next) => setForm((prev) => ({ ...prev, profilePhotoUrl: typeof next === "string" ? next : "" }))}
						/>
					</div>
				</div>

				<div className="mt-4 rounded-xl border border-border p-3">
					<p className="text-sm font-semibold">Bottom bar tabs</p>
					<div className="mt-3 space-y-3">
						{selectedTabs.map((moduleId, index) => (
							<label key={`${moduleId}-${index}`} className="block text-sm">
								<span className="mb-1 block text-muted-foreground">Tab {index + 1}</span>
								<select
									className="w-full rounded-xl border border-border bg-background px-3 py-2"
									value={moduleId}
									onChange={(event) => updateTab(index, event.target.value as ProviderAppModule)}
								>
									{tabOptions[index].map((option) => (
										<option key={option} value={option}>
											{PROVIDER_APP_MODULE_META[option]?.label ?? option}
										</option>
									))}
								</select>
							</label>
						))}
					</div>
				</div>

				<button
					type="button"
					onClick={() => void mutation.mutateAsync()}
					disabled={mutation.isPending}
					className="mt-4 rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background"
				>
					{mutation.isPending ? "Saving..." : "Save profile"}
				</button>
			</section>
		</main>
	);
}
