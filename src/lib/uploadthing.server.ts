import { createUploadthing } from "uploadthing/server";
import type { FileRouter } from "uploadthing/server";

const f = createUploadthing();

// FileRouter for your app, can contain multiple FileRoutes
export const uploadRouter = {
	// Define as many FileRoutes as you like, each with a unique routeSlug
	imageUploader: f({
		image: {
			/**
			 * For full list of options and defaults, see the File Route API reference
			 * @see https://docs.uploadthing.com/file-routes#route-config
			 */
			maxFileSize: "2MB",
			maxFileCount: 1,
		},
	}, { awaitServerData: false })
		.onUploadComplete(async ({ file }) => ({ url: file.ufsUrl })),
	photo: f({ image: { maxFileSize: '2MB', maxFileCount: 1 } }, { awaitServerData: false }).onUploadComplete(({ file }) => ({
		url: file.ufsUrl
	})),
	licenseDocuments: f({
		image: { maxFileSize: '8MB', maxFileCount: 5 },
		pdf: { maxFileSize: '8MB', maxFileCount: 5 }
	}, { awaitServerData: false }).onUploadComplete(({ file }) => ({ url: file.ufsUrl })),
	feedbackScreenshot: f({ image: { maxFileSize: '10MB', maxFileCount: 1 } }, { awaitServerData: false }).onUploadComplete(({ file }) => ({
		url: file.ufsUrl
	})),
	testimonialVideo: f({ video: { maxFileSize: '64MB', maxFileCount: 1 } }, { awaitServerData: false }).onUploadComplete(
		({ file }) => ({ url: file.ufsUrl })
	)
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
