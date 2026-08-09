import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const articleBaseFields = {
	title: { type: "text", label: "Title", required: true },
	excerpt: { type: "textarea", label: "Excerpt", required: true },
	content: { type: "textarea", label: "Content", required: true },
	coverImage: { type: "text", label: "Cover image URL" },
	status: { type: "select", label: "Status", defaultValue: "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }] },
} satisfies FieldRecord;

export const createArticleFields = articleBaseFields;
export const editArticleFields = { id: { type: "hidden", required: true }, contentType: { type: "hidden", defaultValue: "markdown" }, ...articleBaseFields } satisfies FieldRecord;
export const articleMetadataFields = {
	title: articleBaseFields.title,
	excerpt: articleBaseFields.excerpt,
	coverImage: articleBaseFields.coverImage,
	status: articleBaseFields.status,
} satisfies FieldRecord;
export const editArticleMetadataFields = { id: { type: "hidden", required: true }, ...articleMetadataFields } satisfies FieldRecord;
export const createArticleSchema = defineForm(createArticleFields);
export const editArticleSchema = defineForm(editArticleFields);
export const editArticleMetadataSchema = defineForm(editArticleMetadataFields);
export type CreateArticleFormValues = (typeof createArticleSchema)["~standard"]["types"]["output"];
export type EditArticleFormValues = (typeof editArticleSchema)["~standard"]["types"]["output"];
