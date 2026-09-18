import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Content, JSONContent } from "@tiptap/core";
import { useEffect, useMemo, useState } from "react";
import Form from "#/components/form";
import { ResponsiveFormOverlay } from "#/components/form/responsive-form-overlay";
import { useFormServerMutation } from "#/components/form/use-form-server-mutation";
import { Editor } from "#/components/editor";
import { Button } from "#/components/ui/button";
import { toast } from "#/components/ui/toast";
import { addDefaultValues } from "#/components/form/helpers";
import { editArticleMetadataFields } from "./form";
import { updateArticleFn } from "./functions";
import { articleQueryOptions, providerAppQueryKeys } from "../query-options";
import { useProviderServiceParam } from "../use-provider-service-param";

const emptyDocument: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

function textFromNode(node: JSONContent | undefined) {
	return node?.content?.map((child) => child.text ?? "").join("") ?? "";
}

function contentForArticle(content: string, contentType: string, title: string, excerpt: string): JSONContent {
	let parsedContent: JSONContent = emptyDocument;
	if (contentType === "json") {
		try {
			const parsed = JSON.parse(content) as Content;
			if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && parsed.type === "doc") parsedContent = parsed;
		} catch {
			parsedContent = emptyDocument;
		}
	} else if (content.trim()) {
		parsedContent = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: content }] }] };
	}

	const existingBlocks = [...(parsedContent.content ?? [])];
	if (existingBlocks[0]?.type === "heading") existingBlocks.shift();
	if (existingBlocks[0]?.type === "paragraph" && textFromNode(existingBlocks[0]) === excerpt) existingBlocks.shift();
	return {
		type: "doc",
		content: [
			{ type: "heading", attrs: { level: 1 }, content: title ? [{ type: "text", text: title }] : undefined },
			{ type: "paragraph", content: excerpt ? [{ type: "text", text: excerpt }] : undefined },
			...existingBlocks,
		],
	};
}

function contentWithArticleMetadata(content: Content, title: string, excerpt: string): JSONContent {
	const document = (typeof content === "object" && !Array.isArray(content) ? content : emptyDocument) as JSONContent;
	const blocks = [...(document.content ?? [])];
	blocks[0] = { type: "heading", attrs: { level: 1 }, content: title ? [{ type: "text", text: title }] : undefined };
	blocks[1] = { type: "paragraph", content: excerpt ? [{ type: "text", text: excerpt }] : undefined };
	return { ...document, content: blocks };
}

export function ArticleDetailPage({ articleId }: { articleId: string }) {
	const service = useProviderServiceParam();
	const queryClient = useQueryClient();
	const articleQuery = useQuery(articleQueryOptions(service, articleId));
	const article = articleQuery.data;
	const [metadataOpen, setMetadataOpen] = useState(false);
	const [content, setContent] = useState<Content | null>(null);
	const [dirty, setDirty] = useState(false);
	const [saved, setSaved] = useState(false);
	const [metadataDraft, setMetadataDraft] = useState({ title: "", excerpt: "" });
	const [metadataArticleId, setMetadataArticleId] = useState<string | null>(null);
	const update = useFormServerMutation(updateArticleFn, {
		onSuccess: async (result) => {
			setDirty(false);
			setSaved(true);
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: providerAppQueryKeys.articles }),
				queryClient.setQueryData(providerAppQueryKeys.article(articleId), result),
			]);
			toast.add({ title: "Article saved", type: "success" });
		},
	});

	useEffect(() => {
		if (article && article.id !== metadataArticleId) {
			setMetadataDraft({ title: article.title, excerpt: article.excerpt });
			setMetadataArticleId(article.id);
		}
	}, [article, metadataArticleId]);

	const initialContent = useMemo(
		() => (article ? contentForArticle(article.content, article.contentType, metadataDraft.title || article.title, metadataDraft.excerpt || article.excerpt) : emptyDocument),
		[article, metadataDraft.excerpt, metadataDraft.title],
	);
	const metadataFields = useMemo(() => article ? addDefaultValues(editArticleMetadataFields, {
		id: article.id,
		title: metadataDraft.title || article.title,
		excerpt: metadataDraft.excerpt || article.excerpt,
		coverImage: article.coverImage ?? "",
		status: article.status,
	}) : editArticleMetadataFields, [article, metadataDraft]);
	const editorContent = content ?? initialContent;

	async function saveArticle(
		nextContent = content ?? initialContent,
		metadata?: { id: string; title: string; excerpt: string; coverImage?: string | null; status?: string },
	) {
		const resolvedMetadata = metadata ?? (article ? { ...article, ...metadataDraft } : undefined);
		if (!resolvedMetadata?.id) return;
		return update.onSubmit({
			service,
			id: resolvedMetadata.id,
			title: resolvedMetadata.title,
			excerpt: resolvedMetadata.excerpt,
			content: JSON.stringify(nextContent),
			coverImage: resolvedMetadata.coverImage ?? "",
			status: (resolvedMetadata.status ?? "draft") as "draft" | "published" | "archived",
			contentType: "json",
		});
	}

	if (articleQuery.isLoading) return <p className="text-sm text-muted-foreground" role="status">Loading article...</p>;
	if (articleQuery.error || !article) return <main className="space-y-4"><p className="text-sm text-destructive" role="alert">{articleQuery.error instanceof Error ? articleQuery.error.message : "Article not found."}</p><Button nativeButton={false} render={<Link to="/$service/articles" params={{ service }} />} variant="outline">Back to articles</Button></main>;

	return <main className="-mx-4 min-h-[calc(100svh-5rem)] bg-background sm:-mx-6">
		<header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6">
			<div className="overflow-x-auto">
				<div className="flex min-w-max items-center gap-3">
				<Button nativeButton={false} render={<Link to="/$service/articles" params={{ service }} />} variant="ghost" size="sm">Back</Button>
				<div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{article.title}</p><p className="text-xs text-muted-foreground">{dirty ? "Unsaved changes" : saved ? "Saved" : article.status}</p></div>
				<Button type="button" variant="outline" size="sm" onClick={() => setMetadataOpen(true)}>Edit</Button>
				<Button type="button" size="sm" disabled={update.isPending || !dirty} onClick={() => void saveArticle()}>{update.isPending ? "Saving..." : "Save"}</Button>
				</div>
			</div>
		</header>
		{update.error ? <p className="mx-auto max-w-3xl px-4 pt-4 text-sm text-destructive" role="alert">{update.error}</p> : null}
		<div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-10">
			<Editor
				key={article.id}
				content={editorContent}
				setContent={(next) => { setContent(next); setDirty(true); setSaved(false); }}
				articleStructure={{
					title: metadataDraft.title || article.title,
					description: metadataDraft.excerpt || article.excerpt,
					onMetadataChange: ({ title, description }) => {
						setMetadataDraft((current) => ({ ...current, title, excerpt: description }));
						setDirty(true);
						setSaved(false);
					},
				}}
			/>
		</div>
		<ResponsiveFormOverlay open={metadataOpen} onOpenChange={setMetadataOpen} title="Edit article details" description="Update the title, summary, cover image, and publication status.">
			<Form key={article.id} fields={metadataFields} errors={update.formErrors ?? undefined} onValuesChange={(values) => {
				const title = String(values.title ?? metadataDraft.title);
				const excerpt = String(values.excerpt ?? metadataDraft.excerpt);
				setMetadataDraft((current) => ({ ...current, title, excerpt }));
				setContent((current) => contentWithArticleMetadata(current ?? initialContent, title, excerpt));
				setDirty(true);
				setSaved(false);
			}} onSubmit={async (values) => { const result = await saveArticle(content ?? initialContent, values); if (result) setMetadataOpen(false); }}>
				{(Render) => <><Render className="flex min-w-0 flex-col gap-5" /><div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={() => setMetadataOpen(false)}>Cancel</Button><Button type="submit" disabled={update.isPending}>{update.isPending ? "Saving..." : "Save details"}</Button></div></>}
			</Form>
		</ResponsiveFormOverlay>
	</main>;
}
