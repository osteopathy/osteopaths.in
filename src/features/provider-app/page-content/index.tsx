import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import Form from "#/components/form";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { providerAppQueryKeys, providerPageContentQueryOptions } from "../query-options";
import {
	getProviderPageContentEditorFn,
	previewProviderPageContentFn,
	revertProviderPageContentFn,
	saveProviderPageContentFn,
} from "./functions";
import { providerPageContentFields, type ProviderPageContentFormValues } from "./form";
import { useProviderServiceParam } from "../use-provider-service-param";

function formatRevisionDate(value: Date | number | string) {
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function ProviderPageContentPage() {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const query = useQuery(providerPageContentQueryOptions(service));
	const preview = useServerFn(previewProviderPageContentFn);
	const revert = useServerFn(revertProviderPageContentFn);
	const {
		onSubmit: save,
		error: submitError,
		formErrors,
		isPending: isSaving,
	} = useFormServerMutation(saveProviderPageContentFn, {
		onSuccess: async () => {
			toast.add({ title: "Page content saved", type: "success" });
			await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.pageContent });
		},
	});
	const [previewRevisionId, setPreviewRevisionId] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	const data = query.data;
	const previewRevision = data?.revisions.find((revision) => revision.id === previewRevisionId) ?? data?.live;

	async function selectRevision(revisionId: string) {
		setActionError(null);
		setPreviewRevisionId(revisionId);
		try {
			await preview({ data: { service, revisionId } });
		} catch (error) {
			setActionError(error instanceof Error ? error.message : "Unable to preview this revision.");
		}
	}

	async function handleRevert(revisionId: string) {
		setActionError(null);
		try {
			await revert({ data: { service, revisionId } });
			toast.add({ title: "Page content reverted", type: "success" });
			setPreviewRevisionId(null);
			await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.pageContent });
		} catch (error) {
			setActionError(error instanceof Error ? error.message : "Unable to revert this revision.");
		}
	}

	if (query.isLoading) return <main className="rounded-2xl border border-border bg-card p-4" role="status">Loading page content...</main>;
	if (query.error || !data) {
		return <main className="rounded-2xl border border-border bg-card p-4" role="alert"><p className="text-sm text-destructive">{query.error instanceof Error ? query.error.message : "Unable to load page content."}</p><Button className="mt-3" variant="outline" onClick={() => void query.refetch()}>Retry</Button></main>;
	}

	return (
		<main className="space-y-4">
			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Public profile</p>
						<h1 className="mt-1 text-xl font-semibold">Page content</h1>
						<p className="mt-1 max-w-xl text-sm text-muted-foreground">Write the About, Approach, and FAQ sections clients see. Saving publishes a new live revision immediately.</p>
					</div>
					<Link to="/$service/public-details" params={{ service }} className="text-sm font-semibold underline underline-offset-4">Profile details</Link>
				</div>
				{submitError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{submitError}</p> : null}
				{actionError ? <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{actionError}</p> : null}
				<Form
					key={data.live.id}
					className="mt-5 space-y-4"
					fields={providerPageContentFields}
					defaultValues={data.live}
					errors={formErrors ?? undefined}
					onSubmit={async (values) => { await save({ service, ...(values as ProviderPageContentFormValues) }); }}
				>
					{(Render) => <><Render className="flex min-w-0 flex-col gap-5" /><Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : "Save page content"}</Button></>}
				</Form>
			</section>

			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div>
					<h2 className="text-base font-semibold">Live provider statistics</h2>
					<p className="mt-1 text-sm text-muted-foreground">These values are managed in your profile and update here automatically. They are not part of page content revisions.</p>
				</div>
				<div className="mt-4 grid gap-3 sm:grid-cols-3">
					{data.stats.filter((stat) => stat.value?.trim()).map((stat) => <div key={stat.id} className="rounded-xl border border-border bg-background p-3"><p className="text-lg font-semibold">{stat.value}</p><p className="text-sm text-muted-foreground">{stat.label}</p></div>)}
					{data.stats.every((stat) => !stat.value?.trim()) ? <p className="text-sm text-muted-foreground">No provider statistics have been added yet.</p> : null}
				</div>
			</section>

			<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
				<div>
					<h2 className="text-base font-semibold">Revision history</h2>
					<p className="mt-1 text-sm text-muted-foreground">History is private to you. Preview a saved revision or revert it as a new live revision.</p>
				</div>
				<ul className="mt-4 divide-y divide-border">
					{data.revisions.map((revision) => {
						const isLive = revision.id === data.live.id;
						return <li key={revision.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold">Revision {revision.revisionNumber} {isLive ? <span className="ml-2 rounded-full bg-muted px-2 py-1 text-xs font-medium">Live</span> : null}</p><p className="text-xs text-muted-foreground">{formatRevisionDate(revision.createdAt)}</p></div><div className="flex gap-2"><Button type="button" size="sm" variant="outline" onClick={() => void selectRevision(revision.id)}>{previewRevisionId === revision.id ? "Previewing" : "Preview"}</Button>{!isLive ? <Button type="button" size="sm" variant="outline" onClick={() => void handleRevert(revision.id)}>Revert</Button> : null}</div></li>;
					})}
				</ul>
				{previewRevision && previewRevisionId ? <div className="mt-4 rounded-xl border border-border bg-background p-4"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Revision {previewRevision.revisionNumber} preview</h3><Button type="button" variant="ghost" size="sm" onClick={() => setPreviewRevisionId(null)}>Close</Button></div><div className="mt-4 space-y-4 text-sm"><div><h4 className="font-semibold">About</h4><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{previewRevision.about || "Not added"}</p></div><div><h4 className="font-semibold">Approach</h4><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{previewRevision.approach || "Not added"}</p></div><div><h4 className="font-semibold">FAQs</h4>{previewRevision.faqs.length ? <ol className="mt-1 list-decimal space-y-2 pl-5">{previewRevision.faqs.map((faq) => <li key={`${faq.question}-${faq.answer}`}><p className="font-medium">{faq.question}</p><p className="text-muted-foreground">{faq.answer}</p></li>)}</ol> : <p className="mt-1 text-muted-foreground">No FAQs added.</p>}</div></div></div> : null}
			</section>
		</main>
	);
}
