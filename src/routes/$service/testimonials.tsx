import { createFileRoute } from "@tanstack/react-router";
import { TestimonialsPage } from "#/features/provider-app/content/testimonials-page";

export const Route = createFileRoute("/$service/testimonials")({
	component: TestimonialsPage,
});
