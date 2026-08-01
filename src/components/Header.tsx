import { Link } from '@tanstack/react-router'
import BetterAuthHeader from '../integrations/better-auth/header-user.tsx'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
		<header className="sticky top-0 z-50 border-b border-[#315c4b]/10 bg-[#f4f1e9]/80 px-4 text-[#183329] backdrop-blur-2xl dark:border-white/10 dark:bg-[#10231d]/80 dark:text-[#eef3e8]">
			<nav className="page-wrap flex min-h-16 items-center gap-3 py-2">
				<div className="m-0 flex-shrink-0 font-['Avenir_Next','Gill_Sans',sans-serif] text-base font-semibold tracking-normal">
          <Link
            to="/"
						className="inline-flex min-h-11 items-center gap-2 text-sm no-underline"
          >
						<span className="grid size-8 place-items-center rounded-full bg-[#1f503e] text-xs font-bold text-[#edf3e7] dark:bg-[#a8c4a7] dark:text-[#16372b]">LT</span>
						Lead Teacher
          </Link>
				</div>

				<div className="ml-auto hidden items-center gap-5 text-sm font-medium md:flex">
					<a href="/#how-it-works" className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white">
						How it works
					</a>
					<Link
						to="/"
						className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white"
						activeProps={{ className: 'nav-link is-active' }}
					>
						Find an osteopath
					</Link>
					<a
						href="/#for-osteopaths"
						className="text-[#60736b] no-underline transition hover:text-[#183329] dark:text-[#b1c1b5] dark:hover:text-white"
					>
						For osteopaths
					</a>
				</div>

				<div className="ml-auto flex items-center gap-1.5 md:ml-2">
					<BetterAuthHeader />
					<ThemeToggle />
				</div>
      </nav>
    </header>
  )
}
