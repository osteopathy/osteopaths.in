import { Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";
import { createArticleFn, deleteArticleFn, updateArticleFn } from "./functions";
import { createArticleFields, editArticleFields, type CreateArticleFormValues, type EditArticleFormValues } from "./form";
import { addDefaultValues } from "#/components/form/helpers";
import { toast } from "#/components/ui/toast";
import { articlesQueryOptions, providerAppQueryKeys } from "../query-options";

export function ArticlesPage() {
	const navigate = useNavigate();
	const { data: session } = authClient.useSession();
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editorOpen, setEditorOpen] = useState(false);
	const queryClient = useQueryClient();
	const { data: articles = [], isLoading, isFetching, error, refetch } = useQuery(articlesQueryOptions());
	const { onSubmit: save, error: saveError, formErrors, isPending: isSaving } = useFormServerMutation(editingId ? updateArticleFn : createArticleFn, {
		onSuccess: async (result) => { toast.add({ title: editingId ? "Article updated" : "Article created", type: "success" }); setEditingId(null); setEditorOpen(false); await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.articles }); if (!editingId && result?.id) await navigate({ to: "/osteopathy/articles/$articleId", params: { articleId: result.id } }); },
	});
	const remove = useServerFn(deleteArticleFn);
	const [isRemoving, setIsRemoving] = useState(false);
	const [removeError, setRemoveError] = useState<string | null>(null);
	const editingArticle = articles.find((article) => article.id === editingId) ?? null;
	const fields = useMemo(() => {
		if (!editingArticle) return createArticleFields;
		return addDefaultValues(editArticleFields, {
			id: editingArticle.id,
			title: editingArticle.title,
			excerpt: editingArticle.excerpt,
			content: editingArticle.content,
			coverImage: editingArticle.coverImage ?? "",
			status: editingArticle.status,
		});
	}, [editingArticle]);

	async function handleSave(data: CreateArticleFormValues | EditArticleFormValues) {
		await save(data);
	}

	async function handleDelete(id: string) {
		setIsRemoving(true); setRemoveError(null);
		try { await remove({ data: { id } }); toast.add({ title: "Article removed", type: "success" }); await queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.articles }); } catch (error) { setRemoveError(error instanceof Error ? error.message : "Unable to remove article."); } finally { setIsRemoving(false); }
	}

	if (!session?.user) return <main className="rounded-2xl border border-border bg-card p-4"><h1 className="text-lg font-semibold">Articles</h1><p className="mt-1 text-sm text-muted-foreground">Please sign in to manage articles.</p></main>;
	return <main className="space-y-4">
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Contents</p><h1 className="mt-1 text-xl font-semibold">Articles</h1><p className="mt-1 text-sm text-muted-foreground">Write and publish practice insights for patients.</p></div><Button type="button" onClick={() => { setEditingId(null); setEditorOpen(true); }}>Add article</Button></div>
			{error ? <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive" role="alert"><span>Unable to load articles.</span><Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>Retry</Button></div> : null}
			{isLoading ? <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">Loading articles...</p> : null}
			{isFetching && !isLoading ? <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">Updating articles...</p> : null}
			{articles.length === 0 && !isLoading && !error ? <p className="mt-4 text-sm text-muted-foreground">No articles added yet.</p> : null}
			<ul className="mt-4 space-y-3">{articles.map((article) => <li key={article.id} className="rounded-xl border border-border bg-background p-3"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link to="/osteopathy/articles/$articleId" params={{ articleId: article.id }} className="font-semibold hover:underline">{article.title}</Link><p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{article.status}</p><p className="mt-1 text-sm text-muted-foreground">{article.excerpt}</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={() => { setEditingId(article.id); setEditorOpen(true); }}>Edit</Button><AlertDialog><AlertDialogTrigger render={<Button type="button" variant="outline" size="sm" disabled={isRemoving} />}>Delete</AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete this article?</AlertDialogTitle><AlertDialogDescription>This removes the article from your provider workspace.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => void handleDelete(article.id)}>Delete article</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></div></li>)}</ul>
			{saveError || removeError ? <p className="mt-3 text-sm text-destructive">{saveError || removeError}</p> : null}
		</section>
		<ResponsiveFormOverlay description={editingId ? "Update this article." : "Add an article for your public content library."} onOpenChange={(open) => { if (!open) { setEditorOpen(false); setEditingId(null); } }} open={editorOpen} title={editingId ? "Edit article" : "Add article"}>
			<Form key={editingId ?? "new"} fields={fields} onSubmit={handleSave} errors={formErrors ?? undefined}>
				{(Render) => <><Render className="flex min-w-0 flex-col gap-5" /><div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={() => { setEditorOpen(false); setEditingId(null); }}>Cancel</Button><Button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : editingId ? "Save article" : "Add article"}</Button></div></>}
			</Form>
		</ResponsiveFormOverlay>
	</main>;
}
