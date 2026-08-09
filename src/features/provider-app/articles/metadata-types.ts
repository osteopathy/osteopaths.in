import type { FieldRecord } from "#/components/form/config";
import { editArticleMetadataSchema } from "./form";

export const editArticleMetadataFields = {
	id: { type: "hidden", required: true },
	title: { type: "text", label: "Title", required: true },
	excerpt: { type: "textarea", label: "Excerpt", required: true },
	coverImage: { type: "text", label: "Cover image URL" },
	status: { type: "select", label: "Status", defaultValue: "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }] },
} satisfies FieldRecord;

export type EditArticleMetadataValues = (typeof editArticleMetadataSchema)["~standard"]["types"]["output"];