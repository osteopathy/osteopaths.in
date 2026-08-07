import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
	beforeLoad: () => {
		throw redirect({ to: '/osteopathy/about', statusCode: 301 })
	},
})
