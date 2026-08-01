import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import Form from "#/components/form";
import type { FieldRecord } from "#/components/form/config";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import type { FormErrors } from "#/components/form/validator";
import {
	createOfferingFn,
	deleteOfferingFn,
	listOfferingsFn,
	updateOfferingFn,
} from "#/features/provider-app/offerings.functions";
import type { OfferingRecord } from "#/features/provider-app/offerings.server";
import { authClient } from "#/lib/auth-client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/offerings")({
	component: OfferingsPage,
});

function OfferingsPage() {
	const { data: session } = authClient.useSession();
	const listOfferings = useServerFn(listOfferingsFn);
	const createOffering = useServerFn(createOfferingFn);
	const updateOffering = useServerFn(updateOfferingFn);
	const deleteOffering = useServerFn(deleteOfferingFn);
	const queryClient = useQueryClient();
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editorOpen, setEditorOpen] = useState(false);
	const [notice, setNotice] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const { data: offerings = [], isLoading, error } = useQuery<OfferingRecord[]>({
		queryKey: ["provider-app", "offerings"],
		queryFn: () => listOfferings(),
		enabled: Boolean(session?.user),
	});

	const editingOffering = useMemo(
		() => offerings.find((offering) => offering.id === editingId) ?? null,
		[offerings, editingId],
	);

	const offeringFields = useMemo(() => ({
		name: {
			type: "text" as const,
			label: "Offering name",
			placeholder: "e.g. Initial consultation",
			required: true,
			defaultValue: editingOffering?.name ?? "",
		},
		description: {
			type: "textarea" as const,
			label: "Description",
			placeholder: "Describe what’s included",
			defaultValue: editingOffering?.description ?? "",
		},
		durationMinutes: {
			type: "number" as const,
			label: "Duration (minutes)",
			placeholder: "45",
			min: 1,
			defaultValue: editingOffering?.durationMinutes ?? 45,
		},
		price: {
			type: "number" as const,
			label: "Price",
			placeholder: "3000",
			min: 0,
			defaultValue: editingOffering?.price ?? 3000,
		},
		currency: {
			type: "select" as const,
			label: "Currency",
			defaultValue: editingOffering?.currency ?? "INR",
			items: [
				{ label: "INR", value: "INR" },
				{ label: "USD", value: "USD" },
				{ label: "EUR", value: "EUR" },
				{ label: "GBP", value: "GBP" },
				{ label: "AUD", value: "AUD" },
			],
		},
		sortOrder: {
			type: "number" as const,
			label: "Sort order",
			placeholder: "0",
			defaultValue: editingOffering?.sortOrder ?? 0,
		},
	}) as FieldRecord, [editingOffering]);

	const saveMutation = useMutation({
		mutationFn: async (payload: {
			name: string;
			description?: string;
			durationMinutes: number;
			price: number;
			currency: string;
			sortOrder: number;
		}) => {
			setNotice(null);
			setErrorMessage(null);

			if (!payload.name.trim()) {
				throw new Error("Offering name is required.");
			}

			if (editingId) {
				return updateOffering({ data: { id: editingId, ...payload } });
			}

			return createOffering({ data: payload });
		},
		onSuccess: async () => {
			setNotice(editingId ? "Offering updated." : "Offering created.");
			setEditingId(null);
			setEditorOpen(false);
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "offerings"] });
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to save offering.");
		},
	});

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => deleteOffering({ data: { id } }),
		onSuccess: async () => {
			setNotice("Offering removed.");
			await queryClient.invalidateQueries({ queryKey: ["provider-app", "offerings"] });
		},
		onError: (err) => {
			setErrorMessage(err instanceof Error ? err.message : "Unable to delete offering.");
		},
	});

	async function handleSubmit(data: Record<string, unknown>, _setErrors: React.Dispatch<React.SetStateAction<FormErrors>>) {
		const payload = {
			name: String(data.name ?? "").trim(),
			description: String(data.description ?? "").trim() || undefined,
			durationMinutes: Number(data.durationMinutes ?? 0),
			price: Number(data.price ?? 0),
			currency: String(data.currency ?? "INR").trim().toUpperCase() || "INR",
			sortOrder: Number(data.sortOrder ?? 0),
		};

		await saveMutation.mutateAsync(payload);
	}

	function startEdit(offering: OfferingRecord) {
		setEditingId(offering.id);
		setEditorOpen(true);
		setNotice(null);
		setErrorMessage(null);
	}

	function closeEditor() {
		setEditingId(null);
		setEditorOpen(false);
		setNotice(null);
		setErrorMessage(null);
	}

	function startCreate() {
		setEditingId(null);
		setEditorOpen(true);
		setNotice(null);
		setErrorMessage(null);
	}

	if (!session?.user) {
		return (
			<main className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
				<h1 className="text-lg font-semibold">Offerings</h1>
				<p className="text-sm text-muted-foreground">Please sign in to manage your consultation types.</p>
			</main>
		);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Offerings</p>
						<h1 className="mt-1 text-xl font-semibold">Manage consultation types</h1>
					</div>
					<Button type="button" onClick={startCreate}>Add offering</Button>
				</div>

				{notice ? <p className="mt-3 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p> : null}
				{errorMessage ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p> : null}
				{error ? <p className="mt-3 text-sm text-red-600">{error instanceof Error ? error.message : "Unable to load offerings."}</p> : null}

				<h2 className="text-lg font-semibold">Current offerings</h2>
				{isLoading ? <p className="mt-2 text-sm text-muted-foreground">Loading offerings...</p> : null}
				{offerings.length === 0 ? (
					<p className="mt-2 text-sm text-muted-foreground">No offerings added yet.</p>
				) : (
					<ul className="mt-3 space-y-3">
						{offerings.map((offering) => (
							<li key={offering.id} className="rounded-xl border border-border bg-background p-3">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="font-semibold text-foreground">{offering.name}</p>
										<p className="text-sm text-muted-foreground">
											{offering.durationMinutes} min • {offering.currency} {offering.price}
										</p>
										{offering.description ? <p className="mt-1 text-sm text-muted-foreground">{offering.description}</p> : null}
									</div>
									<div className="flex gap-2">
										<button type="button" onClick={() => startEdit(offering)} className="text-sm font-semibold text-foreground underline">
											Edit
										</button>
										<button type="button" onClick={() => void deleteMutation.mutateAsync(offering.id)} className="text-sm font-semibold text-red-600 underline">
											Delete
							</button>
									</div>
								</div>
							</li>
						))}
					</ul>
				)}
			</section>

			<ResponsiveFormOverlay
				description={editingId ? "Update the consultation details patients see." : "Add a consultation type patients can choose."}
				onOpenChange={(open) => {
					if (!open) closeEditor();
				}}
				open={editorOpen}
				title={editingId ? "Edit offering" : "Add offering"}
			>
				<Form
					key={editingId ?? "new"}
					fields={offeringFields}
					onSubmit={handleSubmit}
				>
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{errorMessage ? <p className="mt-3 text-sm text-destructive">{errorMessage}</p> : null}
							<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
								<Button type="button" variant="outline" onClick={closeEditor}>Cancel</Button>
								<Button type="submit" disabled={saveMutation.isPending}>
									{saveMutation.isPending ? "Saving..." : editingId ? "Save offering" : "Add offering"}
								</Button>
							</div>
						</>
					)}
				</Form>
			</ResponsiveFormOverlay>
		</main>
	);
}
