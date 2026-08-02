import { useCallback, useMemo, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	AlertCircleIcon,
	File02Icon,
	MultiplicationSignIcon,
	Upload01Icon,
	ZoomInAreaIcon,
	ZoomOutAreaIcon,
} from "@hugeicons/core-free-icons";
import { useUploadThing } from "#/components/file/uploadthing";
import type { UploadRouter } from "#/lib/uploadthing.server";
import { cn } from "#/lib/utils";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Progress } from "#/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "#/components/ui/dialog";
import { Slider } from "#/components/ui/slider";

type UploadKind = "image" | "video" | "file";

type UploadThingUploadProps = {
	value?: string | string[] | null;
	onValueChange: (value: string | string[] | undefined) => void;
	label?: string;
	endpoint: keyof UploadRouter;
	accept?: string;
	maxFiles?: number;
	multiple?: boolean;
	kind?: UploadKind;
	className?: string;
	aspectRatio?: number;
	maxSize?: number;
};

const defaultAcceptByKind: Record<UploadKind, string> = {
	image: "image/*",
	video: "video/*",
	file: "image/png,image/jpeg,application/pdf",
};

export function UploadThingUpload({
	value,
	onValueChange,
	label,
	endpoint,
	accept,
	maxFiles = 1,
	multiple = false,
	kind = "file",
	className,
	aspectRatio = 1,
	maxSize = 2 * 1024 * 1024,
}: UploadThingUploadProps) {
	const inputRef = useRef<HTMLInputElement | null>(null);
	const [progress, setProgress] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [sourceImage, setSourceImage] = useState<string | null>(null);
	const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
	const [crop, setCrop] = useState({ x: 0, y: 0 });
	const [zoom, setZoom] = useState(1);
	const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

	const currentUrls = useMemo(() => {
		if (Array.isArray(value)) {
			return value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0);
		}

		if (typeof value === "string" && value.length > 0) {
			return [value];
		}

		return [] as string[];
	}, [value]);

	const maxAllowedFiles = Math.max(1, maxFiles);
	const canUploadMore = multiple ? currentUrls.length < maxAllowedFiles : true;

	const { startUpload, isUploading } = useUploadThing(endpoint, {
		onUploadProgress: (nextProgress) => setProgress(nextProgress),
		onClientUploadComplete: (files) => {
			const uploadedUrls = (files ?? [])
				.map((file) => file.ufsUrl)
				.filter((url): url is string => typeof url === "string" && url.length > 0);

			if (uploadedUrls.length === 0) {
				setError("Upload finished but no file URL was returned.");
				return;
			}

			if (multiple) {
				const deduped = [...new Set([...currentUrls, ...uploadedUrls])].slice(0, maxAllowedFiles);
				onValueChange(deduped);
			} else {
				onValueChange(uploadedUrls[0]);
			}

			setError(null);
			setProgress(100);
		},
		onUploadError: (uploadError) => {
			setError(uploadError.message);
		},
	});

	const onCropComplete = useCallback((_area: Area, nextArea: Area) => {
		setCroppedAreaPixels(nextArea);
	}, []);

	const createCroppedFile = useCallback(async () => {
		if (!sourceImage || !croppedAreaPixels) return null;

		const image = new Image();
		image.src = sourceImage;
		await new Promise<void>((resolve, reject) => {
			image.onload = () => resolve();
			image.onerror = () => reject(new Error("The selected image could not be read."));
		});

		const canvas = document.createElement("canvas");
		canvas.width = croppedAreaPixels.width;
		canvas.height = croppedAreaPixels.height;
		const context = canvas.getContext("2d");
		if (!context) return null;

		context.drawImage(
			image,
			croppedAreaPixels.x,
			croppedAreaPixels.y,
			croppedAreaPixels.width,
			croppedAreaPixels.height,
			0,
			0,
			croppedAreaPixels.width,
			croppedAreaPixels.height,
		);

		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
		return blob ? new File([blob], "cropped-image.jpg", { type: "image/jpeg" }) : null;
	}, [croppedAreaPixels, sourceImage]);

	function removeAtIndex(index: number) {
		if (multiple) {
			onValueChange(currentUrls.filter((_, itemIndex) => itemIndex !== index));
			return;
		}

		onValueChange(undefined);
	}

	function getKindFromUrl(url: string): UploadKind {
		if (/\.(png|jpe?g|gif|webp|svg)$/i.test(url)) return "image";
		if (/\.(mp4|mov|webm|m4v|avi)$/i.test(url)) return "video";
		return "file";
	}

	async function handleSelectedFiles(fileList: FileList | null) {
		const selectedFiles = Array.from(fileList ?? []);
		if (selectedFiles.length === 0) {
			return;
		}

		setError(null);
		setProgress(0);

		if (kind === "image" && !multiple) {
			const file = selectedFiles[0];
			if (!file.type.startsWith("image/")) {
				setError("Please select an image file.");
				return;
			}
			if (file.size > maxSize) {
				setError(`Image is too large. Maximum size: ${Math.round(maxSize / (1024 * 1024))}MB.`);
				return;
			}

			const reader = new FileReader();
			reader.onload = () => {
				setSourceImage(typeof reader.result === "string" ? reader.result : null);
				setCrop({ x: 0, y: 0 });
				setZoom(1);
				setCroppedAreaPixels(null);
				setIsCropDialogOpen(true);
			};
			reader.onerror = () => setError("The selected image could not be read.");
			reader.readAsDataURL(file);
			return;
		}

		const allowedCount = multiple
			? Math.max(0, maxAllowedFiles - currentUrls.length)
			: 1;

		if (allowedCount <= 0) {
			setError(`Maximum files reached (${maxAllowedFiles}).`);
			return;
		}

		await startUpload(selectedFiles.slice(0, allowedCount));
	}

	async function handleCropApply() {
		try {
			const croppedFile = await createCroppedFile();
			if (!croppedFile) {
				setError("Choose a crop before uploading.");
				return;
			}
			setIsCropDialogOpen(false);
			setError(null);
			setProgress(0);
			await startUpload([croppedFile]);
		} catch (cropError) {
			setError(cropError instanceof Error ? cropError.message : "The image could not be cropped.");
		}
	}

	if (kind === "image" && !multiple) {
		const avatarUrl = currentUrls[0];
		return (
			<div className={cn("flex flex-col items-center gap-4", className)}>
				<div className="relative">
					<div
						className={cn(
							"group/avatar relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-dashed transition-colors",
							isDragging
								? "border-primary bg-primary/5"
								: "border-muted-foreground/25 hover:border-muted-foreground/20",
							avatarUrl && "border-solid"
						)}
						onClick={() => !isUploading && inputRef.current?.click()}
						onDragEnter={(event) => {
							event.preventDefault();
							setIsDragging(true);
						}}
						onDragOver={(event) => {
							event.preventDefault();
							setIsDragging(true);
						}}
						onDragLeave={(event) => {
							event.preventDefault();
							setIsDragging(false);
						}}
						onDrop={async (event) => {
							event.preventDefault();
							setIsDragging(false);
							if (isUploading) return;
							await handleSelectedFiles(event.dataTransfer?.files ?? null);
						}}
					>
						<input
							ref={inputRef}
							type="file"
							accept={accept ?? defaultAcceptByKind.image}
							multiple={false}
							className="sr-only"
							disabled={isUploading}
							onChange={async (event) => {
								await handleSelectedFiles(event.currentTarget.files);
								event.currentTarget.value = "";
							}}
						/>

						{avatarUrl ? (
							<img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
						) : (
							<div className="flex h-full w-full items-center justify-center">
								<HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className="text-muted-foreground size-6" />
							</div>
						)}
					</div>

					{avatarUrl ? (
						<Button
							type="button"
							size="icon"
							variant="outline"
							onClick={() => removeAtIndex(0)}
							className="absolute inset-e-0.5 top-0.5 z-10 size-6 rounded-full dark:bg-zinc-800 hover:dark:bg-zinc-700"
							aria-label="Remove avatar"
						>
							<HugeiconsIcon icon={MultiplicationSignIcon} strokeWidth={2} className="size-3.5" />
						</Button>
					) : null}
				</div>

				<div className="space-y-0.5 text-center">
					<p className="text-sm font-medium">
						{isUploading ? `Uploading ${progress}%...` : avatarUrl ? "Avatar uploaded" : (label ?? "Upload avatar")}
					</p>
					<p className="text-muted-foreground text-xs">
						PNG, JPG, WEBP up to profile limits
					</p>
				</div>

				{isUploading ? (
					<div className="w-full max-w-xs">
						<Progress value={progress} className="h-1.5" />
					</div>
				) : null}

				{error ? (
					<Alert variant="destructive" className="mt-1">
						<HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4" />
						<AlertTitle>Upload failed</AlertTitle>
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				) : null}

				<Dialog open={isCropDialogOpen} onOpenChange={setIsCropDialogOpen}>
					<DialogContent className="sm:max-w-lg">
						<DialogHeader>
							<DialogTitle>Crop image</DialogTitle>
						</DialogHeader>
						{sourceImage ? (
							<div className="space-y-4">
								<div className="relative h-80 w-full overflow-hidden rounded-lg bg-black">
									<Cropper
										image={sourceImage}
										crop={crop}
										zoom={zoom}
										aspect={aspectRatio}
										onCropChange={setCrop}
										onCropComplete={onCropComplete}
										onZoomChange={setZoom}
									/>
								</div>
								<div className="flex items-center gap-3">
									<span className="sr-only">Zoom</span>
									<HugeiconsIcon icon={ZoomOutAreaIcon} strokeWidth={2} className="text-muted-foreground size-4" aria-hidden="true" />
									<Slider
										value={zoom}
										min={1}
										max={3}
										step={0.1}
										onValueChange={(value) => setZoom(typeof value === "number" ? value : (value[0] ?? 1))}
									/>
									<HugeiconsIcon icon={ZoomInAreaIcon} strokeWidth={2} className="text-muted-foreground size-4" aria-hidden="true" />
								</div>
								<div className="flex justify-end gap-2">
									<Button type="button" variant="outline" onClick={() => setIsCropDialogOpen(false)}>Cancel</Button>
									<Button type="button" onClick={handleCropApply} disabled={isUploading}>Apply crop</Button>
								</div>
							</div>
						) : null}
					</DialogContent>
				</Dialog>
			</div>
		);
	}

	return (
		<div className={cn("w-full max-w-2xl", className)}>
			<div
				className={cn(
					"rounded-lg relative border border-dashed p-6 text-center transition-colors",
					isDragging
						? "border-primary bg-primary/5"
						: "border-muted-foreground/25 hover:border-muted-foreground/50"
				)}
				onDragEnter={(event) => {
					event.preventDefault();
					setIsDragging(true);
				}}
				onDragOver={(event) => {
					event.preventDefault();
					setIsDragging(true);
				}}
				onDragLeave={(event) => {
					event.preventDefault();
					setIsDragging(false);
				}}
				onDrop={async (event) => {
					event.preventDefault();
					setIsDragging(false);
					if (isUploading) return;
					await handleSelectedFiles(event.dataTransfer?.files ?? null);
				}}
			>
				<input
					ref={inputRef}
					type="file"
					accept={accept ?? defaultAcceptByKind[kind]}
					multiple={multiple}
					className="sr-only"
					disabled={isUploading}
					onChange={async (event) => {
						await handleSelectedFiles(event.currentTarget.files);
						event.currentTarget.value = "";
					}}
				/>

				<div className="flex flex-col items-center gap-3">
					<div
						className={cn(
							"flex h-14 w-14 items-center justify-center rounded-full",
							isDragging ? "bg-primary/10" : "bg-muted"
						)}
					>
						<HugeiconsIcon
							icon={Upload01Icon}
							strokeWidth={2}
							className={cn("size-6", isDragging ? "text-primary" : "text-muted-foreground")}
						/>
					</div>

					<div className="space-y-1">
						<h3 className="text-base font-semibold">
							{label ?? (multiple ? "Upload files" : "Upload file")}
						</h3>
						<p className="text-muted-foreground text-sm">
							Drag and drop files here or click to browse
						</p>
					</div>

					<Button type="button" onClick={() => inputRef.current?.click()} disabled={isUploading || (!canUploadMore && multiple)}>
						<HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className="size-4" />
						{isUploading ? `Uploading ${progress}%...` : currentUrls.length > 0 && !multiple ? "Replace file" : "Select file"}
					</Button>
				</div>
			</div>

			{(multiple || currentUrls.length > 0 || isUploading) ? (
				<div className="mt-4 flex items-center justify-between">
					<div className="flex items-center gap-2">
						<Badge variant="secondary">Uploaded: {currentUrls.length}</Badge>
						{multiple ? <Badge variant="secondary">Limit: {maxAllowedFiles}</Badge> : null}
						{isUploading ? <Badge variant="secondary">Uploading...</Badge> : null}
					</div>
				</div>
			) : null}

			{isUploading ? (
				<div className="mt-3">
					<Progress value={progress} className="h-1.5" />
				</div>
			) : null}

			{currentUrls.length > 0 ? (
				<div className="mt-4 space-y-3">
					{currentUrls.map((url, index) => {
						const resolvedKind = kind === "file" ? getKindFromUrl(url) : kind;
						return (
							<div key={`${url}-${index}`} className="border-border bg-card rounded-lg border p-2.5">
								<div className="flex items-start gap-2.5">
									<div className="shrink-0">
										{resolvedKind === "image" ? (
											<img src={url} alt="Uploaded" className="rounded-lg h-12 w-12 border object-cover" />
										) : resolvedKind === "video" ? (
											<video src={url} preload="metadata" className="rounded-lg h-12 w-12 border bg-black object-cover" />
										) : (
											<div className="border-border text-muted-foreground rounded-lg flex h-12 w-12 items-center justify-center border">
												<HugeiconsIcon icon={File02Icon} strokeWidth={2} className="size-4" />
											</div>
										)}
									</div>

									<div className="min-w-0 flex-1">
										<div className="flex items-center justify-between gap-2">
											<p className="truncate text-sm font-medium">{url.split("/").pop()}</p>
											<Button
												type="button"
												onClick={() => removeAtIndex(index)}
												variant="ghost"
												size="icon"
												className="text-muted-foreground size-6 hover:bg-transparent hover:opacity-100"
												aria-label="Remove uploaded file"
											>
												<HugeiconsIcon icon={MultiplicationSignIcon} strokeWidth={2} className="size-4" />
											</Button>
										</div>
										<a href={url} target="_blank" rel="noreferrer" className="text-muted-foreground text-xs underline">
											Open file
										</a>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			) : null}

			{!canUploadMore && multiple ? (
				<p className="mt-2 text-xs text-muted-foreground">Maximum files reached ({maxAllowedFiles}).</p>
			) : null}

			{error ? (
				<Alert variant="destructive" className="mt-4">
					<HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4" />
					<AlertTitle>Upload failed</AlertTitle>
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			) : null}
		</div>
	);
}
