import { Link } from '@tanstack/react-router'
import BetterAuthHeader from '../integrations/better-auth/header-user.tsx'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
		<header className="sticky top-0 z-50 border-b border-[#2f8068]/15 bg-[#f5f7ef]/90 px-4 text-[#193b35] backdrop-blur-2xl dark:border-white/10 dark:bg-[#10231d]/90 dark:text-[#eef3e8]">
			<nav className="page-wrap flex min-h-16 items-center gap-3 py-2">
				<div className="m-0 shrink-0 font-['Avenir_Next','Gill_Sans',sans-serif] text-base font-semibold tracking-normal">
          <Link
            to="/"
						className="inline-flex min-h-11 items-center gap-2 text-sm no-underline"
          >
						<Logo className="size-10 rounded-full bg-background p-1" />
						<span className="whitespace-nowrap">Find Your Osteopath</span>
          </Link>
				</div>

				<div className="ml-auto hidden items-center gap-5 text-sm font-medium md:flex">
					<a
						href="/#how-it-works"
						className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white"
					>
						How it works
					</a>
					<Link
						to="/brand"
						className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white"
					>
						Roadmap
					</Link>
					<Link
						to="/$service/about"
						params={{ service: "osteopathy" }}
						className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white"
					>
						About osteopathy
					</Link>
					<Link
						to="/"
						className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white"
						activeProps={{ className: 'nav-link is-active' }}
					>
						Find an osteopath
					</Link>
				</div>

				<div className="ml-auto flex items-center gap-1.5 md:ml-2">
					<BetterAuthHeader />
					<ThemeToggle />
				</div>
      </nav>
    </header>
  )
}
