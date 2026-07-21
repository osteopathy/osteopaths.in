import { createRouteHandler } from "uploadthing/server";
import { uploadRouter } from "#/lib/uploadthing.server";
import { createFileRoute } from "@tanstack/react-router";

const UPLOADTHING_TOKEN = process.env.UPLOADTHING_TOKEN!;

const handleUploadThingRequest = createRouteHandler({
	router: uploadRouter,
	config: { token: UPLOADTHING_TOKEN },
});

export const Route = createFileRoute("/api/uploadthing/")({
	server: {
		handlers: {
			GET: ({ request }) => handleUploadThingRequest(request),
			POST: ({ request }) => handleUploadThingRequest(request),
		},
	},
});
