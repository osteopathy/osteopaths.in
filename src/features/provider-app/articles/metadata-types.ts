import type { FieldRecord } from "#/components/form/config";
import { editArticleMetadataSchema } from "./form";

export const editArticleMetadataFields = {
	id: { type: "hidden", required: true },
	coverImage: { type: "uploadthing-image", label: "Upload cover image", endpoint: "imageUploader" },
	title: { type: "text", label: "Title", required: true },
	excerpt: { type: "textarea", label: "Description", required: true },
	status: { type: "native-select", label: "Status", defaultValue: "draft", items: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }] },
} satisfies FieldRecord;

export type EditArticleMetadataValues = (typeof editArticleMetadataSchema)["~standard"]["types"]["output"];
