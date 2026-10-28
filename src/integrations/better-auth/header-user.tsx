import { authClient } from '#/lib/auth-client'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { getAdminAccessFn } from '#/features/admin/functions'

export default function BetterAuthHeader() {
  const { data: session, isPending } = authClient.useSession()
	const checkAdminAccess = useServerFn(getAdminAccessFn)
	const { data: isAdmin } = useQuery({
		queryKey: ['admin', 'access'],
		queryFn: () => checkAdminAccess(),
		enabled: Boolean(session?.user),
	})

  if (isPending) {
    return (
      <div className="h-8 w-8 bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
    )
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
		<Link to="/$service/dashboard" params={{ service: 'osteopathy' }} aria-label="Open your dashboard" className="shrink-0">
        {session.user.image ? (
          <img src={session.user.image} alt="" className="h-8 w-8" />
        ) : (
          <div className="h-8 w-8 bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
              {session.user.name?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
        )}
		</Link>
		<Link to="/$service/dashboard" params={{ service: 'osteopathy' }} className="inline-flex h-9 items-center border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800">
			Dashboard
		</Link>
			{isAdmin === true ? (
				<Link to="/admin/users" className="inline-flex h-9 items-center border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50 dark:hover:bg-neutral-800">
					Admin
				</Link>
			) : null}
        <button
          onClick={() => {
						void authClient.signOut().then(() => {
							window.location.assign('/')
						})
          }}
          className="flex-1 h-9 px-4 text-sm font-medium bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
        >
          Sign out
        </button>
      </div>
    )
  }

  return (
    <Link
			to="/sign-in"
      className="h-9 px-4 text-sm font-medium bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors inline-flex items-center"
    >
      Sign in
    </Link>
  )
}
