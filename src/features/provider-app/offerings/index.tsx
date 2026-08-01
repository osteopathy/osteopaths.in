import { useMemo, useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { authClient } from "#/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { createOfferingFields } from "./form";
import type { OfferingRecord } from "./server";
import { useOfferingsManagement } from "./use-offerings-management";

export function OfferingsPage() {
	const { data: session } = authClient.useSession();
	const {
		offerings,
		isLoading,
		loadError,
		save,
		remove,
		isSaving,
		isRemoving,
	} = useOfferingsManagement(Boolean(session?.user));
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editorOpen, setEditorOpen] = useState(false);
	const [notice, setNotice] = useState<string | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const editingOffering = useMemo(
		() => offerings.find((offering) => offering.id === editingId) ?? null,
		[offerings, editingId],
	);

	const offeringFields = useMemo(
		() => createOfferingFields(editingOffering),
		[editingOffering],
	);

	async function handleSubmit(data: Record<string, unknown>) {
		const input = {
			name: String(data.name ?? "").trim(),
			description: String(data.description ?? "").trim() || undefined,
			durationMinutes: Number(data.durationMinutes ?? 0),
			price: Number(data.price ?? 0),
			currency: String(data.currency ?? "INR").trim().toUpperCase() || "INR",
			sortOrder: Number(data.sortOrder ?? 0),
		};

		setNotice(null);
		setErrorMessage(null);
		try {
			await save({ id: editingId ?? undefined, input });
			setNotice(editingId ? "Offering updated." : "Offering created.");
			setEditingId(null);
			setEditorOpen(false);
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to save offering.");
		}
	}

	async function handleDelete(id: string) {
		setErrorMessage(null);
		try {
			await remove(id);
			setNotice("Offering removed.");
		} catch (error) {
			setErrorMessage(error instanceof Error ? error.message : "Unable to delete offering.");
		}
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
				{loadError ? <p className="mt-3 text-sm text-red-600">{loadError instanceof Error ? loadError.message : "Unable to load offerings."}</p> : null}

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
										<AlertDialog>
											<AlertDialogTrigger asChild>
												<Button type="button" size="sm" variant="destructive" disabled={isRemoving}>Delete</Button>
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Delete this offering?</AlertDialogTitle>
													<AlertDialogDescription>This permanently removes the consultation type from your public profile.</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction onClick={() => void handleDelete(offering.id)}>Delete offering</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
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
				<Form key={editingId ?? "new"} fields={offeringFields} onSubmit={handleSubmit}>
					{(Render) => (
						<>
							<Render className="grid gap-3 sm:grid-cols-2" />
							{errorMessage ? <p className="mt-3 text-sm text-destructive">{errorMessage}</p> : null}
							<div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
								<Button type="button" variant="outline" onClick={closeEditor}>Cancel</Button>
								<Button type="submit" disabled={isSaving}>
									{isSaving ? "Saving..." : editingId ? "Save offering" : "Add offering"}
								</Button>
							</div>
						</>
					)}
				</Form>
			</ResponsiveFormOverlay>
		</main>
	);
}