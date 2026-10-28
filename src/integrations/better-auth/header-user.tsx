import { authClient } from '#/lib/auth-client'
import { Link, useNavigate } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { Menu01Icon } from '@hugeicons/core-free-icons'
import { Button } from '#/components/ui/button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
	PHASE_ONE_PROVIDER_TABS,
	PHASE_ONE_PROVIDER_TAB_META,
	PROVIDER_APP_MODULE_META,
	PROVIDER_APP_MODULES,
} from '#/features/provider-app/navigation'
import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { getAdminAccessFn } from '#/features/admin/functions'

// Sign-in lands everyone in this Service's dashboard, so the menu does too.
const MENU_SERVICE = 'osteopathy'
const MENU_SCREENS = PHASE_ONE_PROVIDER_TABS.map((id) => PHASE_ONE_PROVIDER_TAB_META[id])
const MORE_SCREENS = PROVIDER_APP_MODULES.filter((id) => !(PHASE_ONE_PROVIDER_TABS as readonly string[]).includes(id)).map((id) => PROVIDER_APP_MODULE_META[id])

export default function BetterAuthHeader() {
	const navigate = useNavigate()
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
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="icon" aria-label="Open menu">
              <HugeiconsIcon icon={Menu01Icon} aria-hidden="true" className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">{session.user.name || session.user.email}</DropdownMenuLabel>
            {MENU_SCREENS.map(({ label, to }) => (
              <DropdownMenuItem key={to} onClick={() => void navigate({ to, params: { service: MENU_SERVICE } })}>
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>More</DropdownMenuLabel>
            {MORE_SCREENS.map(({ label, to }) => (
              <DropdownMenuItem key={to} onClick={() => void navigate({ to, params: { service: MENU_SERVICE } })}>
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          {isAdmin === true ? (
            <DropdownMenuItem onClick={() => void navigate({ to: '/admin/users' })}>Admin</DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              void authClient.signOut().then(() => {
                window.location.assign('/')
              })
            }}
          >
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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
