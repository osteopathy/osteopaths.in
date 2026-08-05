import type { FeedbackSubmissionInput } from "./form";
import { createFeedbackReference } from "./form";

async function requireSignedInUser(headers: Headers) {
	const [{ auth }] = await Promise.all([import("#/lib/auth")]);
	const session = await auth.api.getSession({ headers });
	if (!session?.user?.id) {
		throw new Error("Please sign in to continue.");
	}
	return session.user.id;
}

export async function submitFeedback(headers: Headers, input: FeedbackSubmissionInput): Promise<{ reference: string }> {
	const userId = await requireSignedInUser(headers);
	const [{ db }, { feedbackTable }] = await Promise.all([import("#/db"), import("#/db/schema")]);

	const [created] = await db.transaction(async (tx) => {
		const inserted = await tx.insert(feedbackTable).values({
			userId,
			category: input.category as "bug_report",
			title: input.title,
			description: input.description,
			screenshotUrl: input.screenshotUrl ?? null,
			routePath: input.routePath,
			routeContext: input.routeContext ?? null,
		}).returning({ id: feedbackTable.id });
		return inserted;
	});

	if (!created) {
		throw new Error("Unable to submit feedback.");
	}

	return { reference: createFeedbackReference(created.id) };
}
