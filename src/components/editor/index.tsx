"use client"

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react"
import { EditorContent, EditorContext, useEditor, type Content } from "@tiptap/react"

// --- Tiptap Core Extensions ---
import { StarterKit } from "@tiptap/starter-kit"
import Document from "@tiptap/extension-document"
import { Image } from "@tiptap/extension-image"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TextAlign } from "@tiptap/extension-text-align"
import { Typography } from "@tiptap/extension-typography"
import { Highlight } from "@tiptap/extension-highlight"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { FindAndReplace } from "@tiptap/extension-find-and-replace"
import { Placeholder, Selection } from "@tiptap/extensions"

// --- UI Primitives ---
import { Button } from "#/components/editor/ui-primitive/button"
import { Spacer } from "#/components/editor/ui-primitive/spacer"
import {
	Toolbar,
	ToolbarGroup,
	ToolbarSeparator,
} from "#/components/editor/ui-primitive/toolbar"

// --- Tiptap Node ---
import { ImageUploadNode } from "#/components/editor/node/image-upload-node/image-upload-node-extension"
import { HorizontalRule } from "#/components/editor/node/horizontal-rule-node/horizontal-rule-node-extension"
import "#/components/editor/node/blockquote-node/blockquote-node.scss"
import "#/components/editor/node/code-block-node/code-block-node.scss"
import "#/components/editor/node/horizontal-rule-node/horizontal-rule-node.scss"
import "#/components/editor/node/list-node/list-node.scss"
import "#/components/editor/node/image-node/image-node.scss"
import "#/components/editor/node/heading-node/heading-node.scss"
import "#/components/editor/node/paragraph-node/paragraph-node.scss"

// --- Tiptap UI ---
import { HeadingDropdownMenu } from "#/components/editor/ui/heading-dropdown-menu"
import { ImageUploadButton } from "#/components/editor/ui/image-upload-button"
import { ListDropdownMenu } from "#/components/editor/ui/list-dropdown-menu"
import { BlockquoteButton } from "#/components/editor/ui/blockquote-button"
import { CodeBlockButton } from "#/components/editor/ui/code-block-button"
import {
	ColorHighlightPopover,
	ColorHighlightPopoverContent,
	ColorHighlightPopoverButton,
} from "#/components/editor/ui/color-highlight-popover"
import {
	LinkPopover,
	LinkContent,
	LinkButton,
} from "#/components/editor/ui/link-popover"
import { MarkButton } from "#/components/editor/ui/mark-button"
import { TextAlignButton } from "#/components/editor/ui/text-align-button"
import { UndoRedoButton } from "#/components/editor/ui/undo-redo-button"
import {
	SearchAndReplace,
	SearchAndReplaceButton,
} from "#/components/editor/ui/search-and-replace"

// --- Icons ---
import {
	ArrowLeftIcon,
	HighlighterIcon,
	LinkIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

// --- Hooks ---
import { useIsBreakpoint } from "#/hooks/use-is-breakpoint"
import { useWindowSize } from "#/hooks/use-window-size"
import { useCursorVisibility } from "#/hooks/use-cursor-visibility"

// --- Components ---
import { ThemeToggle } from "#/components/editor/theme-toggle"

// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from "#/lib/tiptap-utils"

// --- Styles ---
import "#/components/editor/index.scss"

const SEARCH_AND_REPLACE_SCROLL_OPTIONS: ScrollIntoViewOptions = {
	block: "center",
}

const ArticleDocument = Document.extend({
	content: "heading block*",
})

const MainToolbarContent = ({
	onHighlighterClick,
	onLinkClick,
	onSearchAndReplaceClick,
	isSearchAndReplaceOpen,
	searchAndReplaceButtonRef,
	isMobile,
}: {
	onHighlighterClick: () => void
	onLinkClick: () => void
	onSearchAndReplaceClick: () => void
	isSearchAndReplaceOpen: boolean
	searchAndReplaceButtonRef: React.RefObject<HTMLButtonElement | null>
	isMobile: boolean
}) => {
	return (
		<>
			<Spacer />

			<ToolbarGroup>
				<UndoRedoButton action="undo" />
				<UndoRedoButton action="redo" />
			</ToolbarGroup>

			<ToolbarSeparator />

			<ToolbarGroup>
				<HeadingDropdownMenu modal={false} levels={[1, 2, 3, 4]} />
				<ListDropdownMenu
					modal={false}
					types={["bulletList", "orderedList", "taskList"]}
				/>
				<BlockquoteButton />
				<CodeBlockButton />
			</ToolbarGroup>

			<ToolbarSeparator />

			<ToolbarGroup>
				<MarkButton type="bold" />
				<MarkButton type="italic" />
				<MarkButton type="strike" />
				<MarkButton type="code" />
				<MarkButton type="underline" />
				{!isMobile ? (
					<ColorHighlightPopover />
				) : (
					<ColorHighlightPopoverButton onClick={onHighlighterClick} />
				)}
				{!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
			</ToolbarGroup>

			<ToolbarSeparator />

			<ToolbarGroup>
				<MarkButton type="superscript" />
				<MarkButton type="subscript" />
			</ToolbarGroup>

			<ToolbarSeparator />

			<ToolbarGroup>
				<TextAlignButton align="left" />
				<TextAlignButton align="center" />
				<TextAlignButton align="right" />
				<TextAlignButton align="justify" />
			</ToolbarGroup>

			<ToolbarSeparator />

			<ToolbarGroup>
				<ImageUploadButton text="Add" />
			</ToolbarGroup>

			<Spacer />

			{isMobile && <ToolbarSeparator />}

			<ToolbarGroup>
				<SearchAndReplaceButton
					ref={searchAndReplaceButtonRef}
					aria-expanded={isSearchAndReplaceOpen}
					data-active-state={isSearchAndReplaceOpen ? "on" : "off"}
					onClick={onSearchAndReplaceClick}
				/>
				<ThemeToggle />
			</ToolbarGroup>
		</>
	)
}

const MobileToolbarContent = ({
	type,
	onBack,
}: {
	type: "highlighter" | "link"
	onBack: () => void
}) => (
	<>
		<ToolbarGroup>
			<Button variant="ghost" onClick={onBack}>
				<HugeiconsIcon icon={ArrowLeftIcon} className="tiptap-button-icon" />
				{type === "highlighter" ? (
					<HugeiconsIcon icon={HighlighterIcon} className="tiptap-button-icon" />
				) : (
					<HugeiconsIcon icon={LinkIcon} className="tiptap-button-icon" />
				)}
			</Button>
		</ToolbarGroup>

		<ToolbarSeparator />

		{type === "highlighter" ? (
			<ColorHighlightPopoverContent />
		) : (
			<LinkContent />
		)}
	</>
)

type ArticleStructure = {
	title: string
	description: string
	onMetadataChange: (metadata: { title: string; description: string }) => void
}

export function Editor({
	content,
	setContent,
	articleStructure,
}: {
	content: Content
	setContent: Dispatch<SetStateAction<Content>>
	articleStructure?: ArticleStructure
}) {
	const isMobile = useIsBreakpoint()
	const { height } = useWindowSize()
	const [mobileView, setMobileView] = useState<"main" | "highlighter" | "link">(
		"main"
	)
	const [isSearchAndReplaceOpen, setIsSearchAndReplaceOpen] = useState(false)
	const toolbarRef = useRef<HTMLDivElement>(null)
	const searchAndReplaceButtonRef = useRef<HTMLButtonElement>(null)

	const editor = useEditor({
		immediatelyRender: false,
		editorProps: {
			attributes: {
				autocomplete: "off",
				autocorrect: "off",
				autocapitalize: "off",
				"aria-label": "Main content area, start typing to enter text.",
				class: "simple-editor",
			},
		},
		extensions: [
			...(articleStructure ? [ArticleDocument] : []),
			StarterKit.configure({
				document: articleStructure ? false : undefined,
				horizontalRule: false,
				link: {
					openOnClick: false,
					enableClickSelection: true,
				},
				...(articleStructure ? { trailingNode: { node: "paragraph" } } : {}),
			}),
			...(articleStructure ? [
				Placeholder.configure({
					placeholder: ({ node }) => node.type.name === "heading"
						? "What's the title?"
						: "Can you add some further context?",
				}),
			] : []),
			HorizontalRule,
			TextAlign.configure({ types: ["heading", "paragraph"] }),
			TaskList,
			TaskItem.configure({ nested: true }),
			Highlight.configure({ multicolor: true }),
			Image,
			Typography,
			Superscript,
			Subscript,
			Selection,
			FindAndReplace.configure({
				searchDebounceMs: 500,
				injectCSS: false,
			}),
			ImageUploadNode.configure({
				accept: "image/*",
				maxSize: MAX_FILE_SIZE,
				limit: 3,
				upload: handleImageUpload,
				onError: (error) => console.error("Upload failed:", error),
			}),
		],
		content,
		onUpdate(props) {
			const nextContent = props.editor.getJSON()
			setContent(nextContent)
			if (articleStructure) {
				const [heading, description] = nextContent.content ?? []
				articleStructure.onMetadataChange({
					title: heading?.type === "heading" ? heading.content?.map((node) => node.text ?? "").join("") ?? "" : "",
					description: description?.type === "paragraph" ? description.content?.map((node) => node.text ?? "").join("") ?? "" : "",
				})
			}
		},
	})

	useEffect(() => {
		if (!editor || !articleStructure) return
		const nextContent = editor.getJSON()
		if (JSON.stringify(nextContent) !== JSON.stringify(content)) {
			editor.commands.setContent(content, { emitUpdate: false })
		}
	}, [articleStructure, content, editor])

	const rect = useCursorVisibility({
		editor,
		overlayHeight: toolbarRef.current?.getBoundingClientRect().height ?? 0,
	})

	useEffect(() => {
		if (!isMobile && mobileView !== "main") {
			setMobileView("main")
		}
	}, [isMobile, mobileView])

	const openSearchAndReplace = useCallback(() => {
		setMobileView("main")
		setIsSearchAndReplaceOpen(true)
	}, [])

	const closeSearchAndReplace = useCallback(() => {
		setIsSearchAndReplaceOpen(false)
		searchAndReplaceButtonRef.current?.focus()
	}, [])

	const toggleSearchAndReplace = useCallback(() => {
		if (isSearchAndReplaceOpen) {
			closeSearchAndReplace()
			return
		}

		openSearchAndReplace()
	}, [closeSearchAndReplace, isSearchAndReplaceOpen, openSearchAndReplace])

	return (
		<div className="simple-editor-wrapper">
			<EditorContext.Provider value={{ editor }}>
				<Toolbar
					ref={toolbarRef}
					style={{
						...(isMobile
							? {
								bottom: `calc(100% - ${height - rect.y}px)`,
							}
							: {}),
					}}
				>
					{mobileView === "main" ? (
						<MainToolbarContent
							onHighlighterClick={() => setMobileView("highlighter")}
							onLinkClick={() => setMobileView("link")}
							onSearchAndReplaceClick={toggleSearchAndReplace}
							isSearchAndReplaceOpen={isSearchAndReplaceOpen}
							searchAndReplaceButtonRef={searchAndReplaceButtonRef}
							isMobile={isMobile}
						/>
					) : (
						<MobileToolbarContent
							type={mobileView === "highlighter" ? "highlighter" : "link"}
							onBack={() => setMobileView("main")}
						/>
					)}
				</Toolbar>

				<SearchAndReplace
					className="simple-editor-search-and-replace"
					open={isSearchAndReplaceOpen}
					onOpen={openSearchAndReplace}
					onClose={closeSearchAndReplace}
					scrollIntoViewOptions={SEARCH_AND_REPLACE_SCROLL_OPTIONS}
				/>

				<EditorContent
					editor={editor}
					role="presentation"
					className="simple-editor-content"
				/>
			</EditorContext.Provider>
		</div>
	)
}
