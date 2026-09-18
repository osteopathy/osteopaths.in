import { Link } from '@tanstack/react-router'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
		<footer className="border-t border-[#315c4b]/15 bg-[#173c30] px-4 py-10 text-[#afc3b5]">
			<div className="page-wrap flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
				<div>
					<p className="m-0 font-['Avenir_Next','Gill_Sans',sans-serif] text-sm font-semibold text-white">osteopaths.in</p>
					<p className="mt-1 text-xs">Understand, compare, and connect with osteopaths.</p>
				</div>
				<nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
					<Link to="/" className="no-underline hover:text-white">Find an osteopath</Link>
					<Link to="/brand" className="no-underline hover:text-white">Roadmap</Link>
					<Link to="/$service/about" params={{ service: "osteopathy" }} className="no-underline hover:text-white">About osteopathy</Link>
					<Link to="/sign-in" className="no-underline hover:text-white">Sign in</Link>
					<Link to="/terms-and-conditions" className="no-underline hover:text-white">Terms</Link>
					<Link to="/privacy-policy" className="no-underline hover:text-white">Privacy</Link>
				</nav>
        <p className="m-0 text-sm">
					&copy; {year} osteopaths.in. All rights reserved.
				</p>
      </div>
    </footer>
  )
}
