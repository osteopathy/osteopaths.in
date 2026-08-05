import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { feedbackSubmissionSchema } from "./form";
import { submitFeedback } from "./feedback.server";

export const submitFeedbackFn = createServerFn({ method: "POST" })
	.validator(feedbackSubmissionSchema)
	.handler(async ({ data }) => submitFeedback(getRequest().headers, data));
