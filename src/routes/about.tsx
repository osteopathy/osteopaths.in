import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
	beforeLoad: () => {
		throw redirect({ to: '/$service/about', params: { service: 'osteopathy' }, statusCode: 301 })
	},
})
