import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/examples/')({
	component: RouteComponent,
})
import { SimpleEditor } from '@/components/editor'

function RouteComponent() {
	return <SimpleEditor />
}
