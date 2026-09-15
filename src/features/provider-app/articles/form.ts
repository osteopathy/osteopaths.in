import type { FieldRecord } from "#/components/form/config";
import { defineForm } from "#/components/form/schema";

const sharedArticleMetadataFields = {
	coverImage: { type: "uploadthing-image", label: "Upload cover image", endpoint: "imageUploader" },
	title: { type: "text", label: "Title", required: true },
	excerpt: { type: "textarea", label: "Description", required: true },
} satisfies FieldRecord;

export const createArticleFields = {
	...sharedArticleMetadataFields,
	content: { type: "hidden", defaultValue: JSON.stringify({ type: "doc", content: [{ type: "paragraph" }] }) },
	contentType: { type: "hidden", defaultValue: "json" },
	status: { type: "hidden", defaultValue: "draft" },
} satisfies FieldRecord;
const articleBaseFields = {
	...sharedArticleMetadataFields,
	content: { type: "textarea", label: "Content", required: true },
} satisfies FieldRecord;

export const editArticleFields = {
	id: { type: "hidden", required: true },
	contentType: { type: "hidden", defaultValue: "markdown" },
	...articleBaseFields,
	status: { type: "native-select", label: "Status", defaultValue: "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }] },
} satisfies FieldRecord;
export const editArticleMetadataFields = {
	id: { type: "hidden", required: true },
	...sharedArticleMetadataFields,
	status: { type: "native-select", label: "Status", defaultValue: "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }] },
} satisfies FieldRecord;
export const createArticleSchema = defineForm(createArticleFields);
export const editArticleSchema = defineForm(editArticleFields);
export const editArticleMetadataSchema = defineForm(editArticleMetadataFields);
export type CreateArticleFormValues = (typeof createArticleSchema)["~standard"]["types"]["output"];
export type EditArticleFormValues = (typeof editArticleSchema)["~standard"]["types"]["output"];
