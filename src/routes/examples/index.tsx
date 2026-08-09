import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/examples/')({
	component: RouteComponent,
})
import { Editor } from '@/components/editor'
import contentI from '@/components/editor/content.json'
import { useState } from 'react'
import type { Content } from '@tiptap/core'

function RouteComponent() {
	const [content, setContent] = useState(contentI as Content);
	return <Editor content={content} setContent={setContent} />
}
