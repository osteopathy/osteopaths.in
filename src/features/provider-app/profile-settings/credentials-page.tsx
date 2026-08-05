import { useMemo, useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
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
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import {
	deleteProviderCredentialFn,
	upsertProviderCredentialFn,
} from "#/features/osteopathy/provider-profile.functions";
import { createCredentialFields } from "./form";
import { useProviderProfileSummary } from "./use-profile-summary";
import type { ProviderCredential } from "#/features/osteopathy/types";
import { toast } from "#/components/ui/toast";

export function CredentialsPage() {
	const [editingId, setEditingId] = useState<string | undefined>();
	const [editorOpen, setEditorOpen] = useState(false);
	const { data, isLoading, isFetching, error, refetch, invalidate } = useProviderProfileSummary(true);
	const { onSubmit: save, error: saveError, formErrors, isPending: isSaving } = useFormServerMutation(upsertProviderCredentialFn, {
		onSuccess: async () => {
			toast.add({ title: editingId ? "Credential updated" : "Credential added", type: "success" });
			setEditorOpen(false);
			setEditingId(undefined);
			await invalidate();
		},
	});
	const { onSubmit: remove, error: removeError, isPending: isRemoving } = useFormServerMutation(deleteProviderCredentialFn, {
		onSuccess: async () => {
			toast.add({ title: "Credential removed", type: "success" });
			await invalidate();
		},
	});
	const editingCredential = data?.credentials.find((credential) => credential.id === editingId);
	const fields = useMemo(() => createCredentialFields(editingCredential), [editingCredential]);

	async function handleSave(formData: Record<string, unknown>) {
		const validity = formData.validity as Record<string, unknown> | undefined;
		await save({
			id: editingId,
			title: String(formData.title ?? ""),
			description: String(formData.description ?? ""),
			issuerName: String(formData.issuerName ?? ""),
			issuerUrl: String(formData.issuerUrl ?? ""),
			validFrom: validity?.validFrom instanceof Date ? validity.validFrom.getTime() : null,
			validUntil: validity?.validUntil instanceof Date ? validity.validUntil.getTime() : null,
			evidenceUrl: String(formData.evidenceUrl ?? ""),
			isPublic: Boolean(formData.isPublic),
		});
	}

	function editCredential(credential: ProviderCredential) {
		setEditingId(credential.id);
		setEditorOpen(true);
	}

	function startNew() {
		setEditingId(undefined);
		setEditorOpen(true);
	}

	function closeEditor() {
		setEditorOpen(false);
		setEditingId(undefined);
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Profile</p>
						<h1 className="mt-1 text-xl font-semibold">Credentials & certifications</h1>
						<p className="mt-1 text-sm text-muted-foreground">Add qualifications and upload evidence for your public profile.</p>
					</div>
					<Button type="button" onClick={startNew}>Add credential</Button>
				</div>

				{saveError ? <p className="mt-3 text-sm text-red-600">{saveError}</p> : null}
				{removeError ? <p className="mt-3 text-sm text-red-600">{removeError}</p> : null}
				{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>{error instanceof Error ? error.message : "Unable to load credentials."}</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}

				{isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading credentials...</p> : null}
				{isFetching && !isLoading ? <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">Updating credentials...</p> : null}
				{data?.credentials.length === 0 && !isLoading && !error ? <p className="mt-4 text-sm text-muted-foreground">No credentials added yet.</p> : null}
				{data?.credentials.length ? (
					<ul className="mt-4 space-y-3">
						{data.credentials.map((credential) => (
							<li key={credential.id} className="rounded-xl border border-border p-3">
								<div className="flex items-start justify-between gap-3">
									<div>
										<p className="font-semibold">{credential.title}</p>
										<p className="text-sm text-muted-foreground">{credential.issuerName}</p>
										<p className="mt-1 text-xs text-muted-foreground">{credential.isPublic ? "Shown on public profile" : "Hidden from public profile"}</p>
									</div>
									<div className="flex flex-wrap items-center gap-2">
										<Button type="button" variant="outline" size="sm" onClick={() => editCredential(credential)}>Edit</Button>
										<AlertDialog>
											<AlertDialogTrigger render={<Button type="button" variant="outline" size="sm" disabled={isRemoving} />}>Delete</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Remove this credential?</AlertDialogTitle>
													<AlertDialogDescription>This removes the credential and its evidence from your provider profile.</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction onClick={() => void remove({ id: credential.id })}>Remove</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
									</div>
								</div>
								<a href={credential.evidenceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold underline">View evidence</a>
							</li>
						))}
					</ul>
				) : null}
			</section>

			<ResponsiveFormOverlay
				description={editingId ? "Update this credential and its supporting evidence." : "Add a credential and upload supporting evidence."}
				onOpenChange={(open) => {
					if (!open) closeEditor();
				}}
				open={editorOpen}
				title={editingId ? "Edit credential" : "Add credential"}
			>
				<Form key={editingId ?? "new"} className="space-y-4" fields={fields} errors={formErrors ?? undefined} onSubmit={async (formData) => { await handleSave(formData as Record<string, unknown>); }}>
					{(Render) => <><Render className="flex min-w-0 flex-col gap-5" /><Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : editingId ? "Save credential" : "Add credential"}</Button></>}
				</Form>
			</ResponsiveFormOverlay>
		</main>
	);
}
