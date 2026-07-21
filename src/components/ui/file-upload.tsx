import { useEffect, useState } from "react"
import {
	formatBytes,
	useFileUpload,
	type FileMetadata,
	type FileWithPreview,
} from "#/hooks/use-file-upload.ts"
import {
	Alert,
	AlertAction,
	AlertDescription,
	AlertTitle,
} from "#/components/ui/alert"
import { Badge } from "#/components/ui/badge.tsx"

import { cn } from "#/lib/utils.ts"
import { Button } from "#/components/ui/button.tsx"
import { Progress } from "#/components/ui/progress.tsx"
import { HugeiconsIcon } from "@hugeicons/react"
import { ImageIcon, UserIcon, Video02Icon, HeadphonesIcon, File02Icon, GoogleSheetIcon, ArchiveIcon, Upload01Icon, MultiplicationSignIcon, AlertCircleIcon, Refresh04Icon } from "@hugeicons/core-free-icons"

interface FileUploadItem extends FileWithPreview {
	progress: number
	status: "uploading" | "completed" | "error"
	error?: string
}

interface ProgressUploadProps {
	maxFiles?: number
	maxSize?: number
	accept?: string
	multiple?: boolean
	className?: string
	onFilesChange?: (files: FileWithPreview[]) => void
	simulateUpload?: boolean
	defaultValue?: FileMetadata[]
}

export function FileUpload({
	maxFiles = 5,
	maxSize = 10 * 1024 * 1024, // 10MB
	accept = "*",
	multiple = true,
	className,
	onFilesChange,
	simulateUpload = true,
	defaultValue,
}: ProgressUploadProps) {
	// const defaultImages: FileMetadata[] = [
	// 	{
	// 		id: "default-3",
	// 		name: "image-1.png",
	// 		size: 42048,
	// 		type: "image/png",
	// 		url: "https://picsum.photos/1000/800?grayscale&random=10",
	// 	},
	// 	{
	// 		id: "default-4",
	// 		name: "image-2.png",
	// 		size: 62807,
	// 		type: "image/png",
	// 		url: "https://picsum.photos/1000/800?grayscale&random=11",
	// 	},
	// ]

	// // Convert default images to FileUploadItem format
	const defaultUploadFiles: FileUploadItem[] = (defaultValue ?? [] as FileMetadata[]).map((image) => ({
		id: image.id,
		file: {
			name: image.name,
			size: image.size,
			type: image.type,
		} as File,
		preview: image.url,
		progress: 100,
		status: "completed" as const,
	}))

	const [uploadFiles, setUploadFiles] =
		useState<FileUploadItem[]>(defaultUploadFiles)

	const [
		{ isDragging, errors },
		{
			removeFile,
			clearFiles,
			handleDragEnter,
			handleDragLeave,
			handleDragOver,
			handleDrop,
			openFileDialog,
			getInputProps,
		},
	] = useFileUpload({
		maxFiles,
		maxSize,
		accept,
		multiple,
		initialFiles: defaultValue,
		onFilesChange: (newFiles) => {
			// Convert to upload items when files change, preserving existing status
			const newUploadFiles = newFiles.map((file) => {
				// Check if this file already exists in uploadFiles
				const existingFile = uploadFiles.find(
					(existing) => existing.id === file.id
				)

				if (existingFile) {
					// Preserve existing file status and progress
					return {
						...existingFile,
						...file, // Update any changed properties from the file
					}
				} else {
					// New file - set to uploading
					return {
						...file,
						progress: 0,
						status: "uploading" as const,
					}
				}
			})
			setUploadFiles(newUploadFiles)
			onFilesChange?.(newFiles)
		},
	})

	// Simulate upload progress
	useEffect(() => {
		if (!simulateUpload) return

		const interval = setInterval(() => {
			setUploadFiles((prev) =>
				prev.map((file) => {
					if (file.status !== "uploading") return file

					const increment = Math.random() * 15 + 5 // 5-20% increment
					const newProgress = Math.min(file.progress + increment, 100)

					// Simulate occasional errors (10% chance when progress > 50%)
					if (newProgress > 50 && Math.random() < 0.1) {
						return {
							...file,
							status: "error" as const,
							error: "Upload failed. Please try again.",
						}
					}

					// Complete when progress reaches 100%
					if (newProgress >= 100) {
						return {
							...file,
							progress: 100,
							status: "completed" as const,
						}
					}

					return {
						...file,
						progress: newProgress,
					}
				})
			)
		}, 500)

		return () => clearInterval(interval)
	}, [simulateUpload])

	const retryUpload = (fileId: string) => {
		setUploadFiles((prev) =>
			prev.map((file) =>
				file.id === fileId
					? {
						...file,
						progress: 0,
						status: "uploading" as const,
						error: undefined,
					}
					: file
			)
		)
	}

	const removeUploadFile = (fileId: string) => {
		setUploadFiles((prev) => prev.filter((file) => file.id !== fileId))
		removeFile(fileId)
	}

	const getFileIcon = (file: File | FileMetadata) => {
		const type = file instanceof File ? file.type : file.type
		if (type.startsWith("image/"))
			return (
				<HugeiconsIcon icon={ImageIcon} strokeWidth={2} className="size-4" />
			)
		if (type.startsWith("video/"))
			return (
				<HugeiconsIcon icon={Video02Icon} strokeWidth={2} className="size-4" />
			)
		if (type.startsWith("audio/"))
			return (
				<HugeiconsIcon icon={HeadphonesIcon} strokeWidth={2} className="size-4" />
			)
		if (type.includes("pdf"))
			return (
				<HugeiconsIcon icon={File02Icon} strokeWidth={2} className="size-4" />
			)
		if (type.includes("word") || type.includes("doc"))
			return (
				<HugeiconsIcon icon={File02Icon} strokeWidth={2} className="size-4" />
			)
		if (type.includes("excel") || type.includes("sheet"))
			return (
				<HugeiconsIcon icon={GoogleSheetIcon} strokeWidth={2} className="size-4" />
			)
		if (type.includes("zip") || type.includes("rar"))
			return (
				<HugeiconsIcon icon={ArchiveIcon} strokeWidth={2} className="size-4" />
			)
		return (
			<HugeiconsIcon icon={File02Icon} strokeWidth={2} className="size-4" />
		)
	}

	const completedCount = uploadFiles.filter(
		(f) => f.status === "completed"
	).length
	const errorCount = uploadFiles.filter((f) => f.status === "error").length
	const uploadingCount = uploadFiles.filter(
		(f) => f.status === "uploading"
	).length
	if (multiple)
		return (
			<div className={cn("w-full max-w-2xl", className)}>
				{/* Upload Area */}
				<div
					className={cn(
						"rounded-lg relative border border-dashed p-8 text-center transition-colors",
						isDragging
							? "border-primary bg-primary/5"
							: "border-muted-foreground/25 hover:border-muted-foreground/50"
					)}
					onDragEnter={handleDragEnter}
					onDragLeave={handleDragLeave}
					onDragOver={handleDragOver}
					onDrop={handleDrop}
				>
					<input {...getInputProps()} className="sr-only" />

					<div className="flex flex-col items-center gap-4">
						<div
							className={cn(
								"flex h-16 w-16 items-center justify-center rounded-full",
								isDragging ? "bg-primary/10" : "bg-muted"
							)}
						>
							<HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className={cn(
								"h-6",
								isDragging ? "text-primary" : "text-muted-foreground"
							)} />
						</div>

						<div className="space-y-2">
							<h3 className="text-lg font-semibold">Upload your files</h3>
							<p className="text-muted-foreground text-sm">
								Drag and drop files here or click to browse
							</p>
							<p className="text-muted-foreground text-xs">
								Support for multiple file types up to {formatBytes(maxSize)} each
							</p>
						</div>

						<Button onClick={openFileDialog}>
							<HugeiconsIcon icon={Upload01Icon} strokeWidth={2} className="h-4 w-4" />
							Select files
						</Button>
					</div>
				</div>

				{/* Upload Stats */}
				{uploadFiles.length > 0 && (
					<div className="mt-6 flex items-center justify-between">
						<div className="flex items-center gap-2">
							<h4 className="text-sm font-medium">Upload Progress</h4>
							<div className="flex items-center gap-2">
								{completedCount > 0 && (
									<Badge variant="secondary">
										Completed: {completedCount}
									</Badge>
								)}
								{errorCount > 0 && (
									<Badge variant="destructive">
										Failed: {errorCount}
									</Badge>
								)}
								{uploadingCount > 0 && (
									<Badge variant="secondary">
										Uploading: {uploadingCount}
									</Badge>
								)}
							</div>
						</div>

						<Button onClick={clearFiles} variant="outline" size="sm">
							Clear all
						</Button>
					</div>
				)}

				{/* File List */}
				{uploadFiles.length > 0 && (
					<div className="mt-4 space-y-3">
						{uploadFiles.map((fileItem: FileUploadItem) => (
							<div
								key={fileItem.id}
								className="border-border bg-card rounded-lg border p-2.5"
							>
								<div className="flex items-start gap-2.5">
									{/* File Icon */}
									<div className="shrink-0">
										{fileItem.preview &&
											fileItem.file.type.startsWith("image/") ? (
											<img
												src={fileItem.preview}
												alt={fileItem.file.name}
												className="rounded-lg h-12 w-12 border object-cover"
											/>
										) : (
											<div className="border-border text-muted-foreground rounded-lg flex h-12 w-12 items-center justify-center border">
												{getFileIcon(fileItem.file)}
											</div>
										)}
									</div>

									{/* File Info */}
									<div className="min-w-0 flex-1">
										<div className="mt-0.75 flex items-center justify-between">
											<p className="inline-flex flex-col justify-center gap-1 truncate font-medium">
												<span className="text-sm">{fileItem.file.name}</span>
												<span className="text-muted-foreground text-xs">
													{formatBytes(fileItem.file.size)}
												</span>
											</p>
											<div className="flex items-center gap-2">
												{/* Remove Button */}
												<Button
													onClick={() => removeUploadFile(fileItem.id)}
													variant="ghost"
													size="icon"
													className="text-muted-foreground size-6 hover:bg-transparent hover:opacity-100"
												>
													<HugeiconsIcon icon={MultiplicationSignIcon} strokeWidth={2} className="size-4" />
												</Button>
											</div>
										</div>

										{/* Progress Bar */}
										{fileItem.status === "uploading" && (
											<div className="mt-2">
												<Progress value={fileItem.progress} className="h-1" />
											</div>
										)}

										{/* Error Message */}
										{fileItem.status === "error" && fileItem.error && (
											<Alert variant="destructive" className="mt-2 px-2 py-1">
												<HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} className="size-4" />
												<AlertTitle className="text-xs">
													{fileItem.error}
												</AlertTitle>
												<AlertAction>
													<Button
														onClick={() => retryUpload(fileItem.id)}
														variant="ghost"
														size="icon"
														className="text-muted-foreground size-6 hover:bg-transparent hover:opacity-100"
													>
														<HugeiconsIcon icon={Refresh04Icon} strokeWidth={2} className="size-3.5" />
													</Button>
												</AlertAction>
											</Alert>
										)}
									</div>
								</div>
							</div>
						))}
					</div>
				)}

				{/* Error Messages */}
				{errors.length > 0 && (
					<Alert variant="destructive" className="mt-5">
						<HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} />
						<AlertTitle>File upload error(s)</AlertTitle>
						<AlertDescription>
							{errors.map((error, index) => (
								<p key={index} className="last:mb-0">
									{error}
								</p>
							))}
						</AlertDescription>
					</Alert>
				)}
			</div>
		)
}

interface AvatarUploadProps {
	maxSize?: number
	className?: string
	onFileChange?: (file: FileWithPreview | null) => void
	defaultValue?: FileMetadata
}

export function ImageUpload({
	maxSize = 2 * 1024 * 1024, // 2MB
	className,
	onFileChange,
	defaultValue,
}: AvatarUploadProps) {
	const [
		{ files, isDragging, errors },
		{
			removeFile,
			handleDragEnter,
			handleDragLeave,
			handleDragOver,
			handleDrop,
			openFileDialog,
			getInputProps,
		},
	] = useFileUpload({
		maxFiles: 1,
		maxSize,
		accept: "image/*",
		multiple: false,
		initialFiles: (defaultValue ? [defaultValue] : [] as FileMetadata[]),
		onFilesChange: (files) => {
			onFileChange?.(files[0] || null)
		},
	})

	const currentFile = files[0]
	const previewUrl = currentFile?.preview || defaultValue

	const handleRemove = () => {
		if (currentFile) {
			removeFile(currentFile.id)
		}
	}

	return (
		<div className={cn("flex flex-col items-center gap-4", className)}>
			{/* Avatar Preview */}
			<div className="relative">
				<div
					className={cn(
						"group/avatar relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-dashed transition-colors",
						isDragging
							? "border-primary bg-primary/5"
							: "border-muted-foreground/25 hover:border-muted-foreground/20",
						previewUrl && "border-solid"
					)}
					onDragEnter={handleDragEnter}
					onDragLeave={handleDragLeave}
					onDragOver={handleDragOver}
					onDrop={handleDrop}
					onClick={openFileDialog}
				>
					<input {...getInputProps()} className="sr-only" />

					{previewUrl ? (
						<img
							src={previewUrl}
							alt="Avatar"
							className="h-full w-full object-cover"
						/>
					) : (
						<div className="flex h-full w-full items-center justify-center">
							<HugeiconsIcon icon={UserIcon} strokeWidth={2} className="text-muted-foreground size-6" />
						</div>
					)}
				</div>

				{/* Remove Button - only show when file is uploaded */}
				{currentFile && (
					<Button
						size="icon"
						variant="outline"
						onClick={handleRemove}
						className="absolute end-0.5 top-0.5 z-10 size-6 rounded-full dark:bg-zinc-800 hover:dark:bg-zinc-700"
						aria-label="Remove avatar"
					>
						<HugeiconsIcon icon={MultiplicationSignIcon} strokeWidth={2} className="size-3.5" />
					</Button>
				)}
			</div>

			{/* Upload Instructions */}
			<div className="space-y-0.5 text-center">
				<p className="text-sm font-medium">
					{currentFile ? "Avatar uploaded" : "Upload avatar"}
				</p>
				<p className="text-muted-foreground text-xs">
					PNG, JPG up to {formatBytes(maxSize)}
				</p>
			</div>

			{/* Error Messages */}
			{errors.length > 0 && (
				<Alert variant="destructive" className="mt-5">
					<HugeiconsIcon icon={AlertCircleIcon} strokeWidth={2} />
					<AlertTitle>File upload error(s)</AlertTitle>
					<AlertDescription>
						{errors.map((error, index) => (
							<p key={index} className="last:mb-0">
								{error}
							</p>
						))}
					</AlertDescription>
				</Alert>
			)}
		</div>
	)
}
