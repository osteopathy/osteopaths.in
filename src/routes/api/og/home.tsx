import { createFileRoute } from "@tanstack/react-router";
import { createHomeOgImageResponse } from "#/features/platform/og-image/home";

export const Route = createFileRoute("/api/og/home")({
	server: {
		handlers: {
			GET: () => createHomeOgImageResponse()
		}
	}
});
