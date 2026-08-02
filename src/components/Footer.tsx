export default function Footer() {
  const year = new Date().getFullYear()

  return (
		<footer className="border-t border-[#315c4b]/15 bg-[#173c30] px-4 py-10 text-[#afc3b5]">
			<div className="page-wrap flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
				<div>
					<p className="m-0 font-['Avenir_Next','Gill_Sans',sans-serif] text-sm font-semibold text-white">osteopaths.in</p>
					<p className="mt-1 text-xs">Understand, compare, and connect with osteopaths.</p>
				</div>
        <p className="m-0 text-sm">
					&copy; {year} osteopaths.in. All rights reserved.
				</p>
      </div>
    </footer>
  )
}
