import type { FieldRecord } from "#/components/form/config";
import type { ArticleRecord } from "./server";

export function createArticleFields(article?: ArticleRecord | null): FieldRecord {
	return {
		title: { type: "text", label: "Title", required: true, defaultValue: article?.title ?? "" },
		excerpt: { type: "textarea", label: "Excerpt", required: true, defaultValue: article?.excerpt ?? "" },
		content: { type: "textarea", label: "Content", required: true, defaultValue: article?.content ?? "" },
		coverImage: { type: "text", label: "Cover image URL", defaultValue: article?.coverImage ?? "" },
		status: {
			type: "select",
			label: "Status",
			defaultValue: article?.status ?? "draft",
			items: [
				{ value: "draft", label: "Draft" },
				{ value: "published", label: "Published" },
				{ value: "archived", label: "Archived" },
			],
		},
	};
}
