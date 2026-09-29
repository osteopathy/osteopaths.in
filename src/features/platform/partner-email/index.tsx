import { useEffect, useRef, useState } from "react"

const CONTACT_NAME = "Sukhpreet Singh"
const CONTACT_EMAIL = "sukhpreetben10@gmail.com"

/**
 * Everything below is written as inline `style` props and a table layout on
 * purpose, not Tailwind classes: Gmail (and most webmail compose windows)
 * strips `<style>` blocks and class names on paste and keeps only inline
 * styles, and a table is far more reliable than flex/grid once it lands in
 * an email client's rendering engine. Do not convert this file to Tailwind.
 */

const body: React.CSSProperties = {
	margin: 0,
	fontFamily: "Arial, Helvetica, sans-serif",
	fontSize: "14px",
	lineHeight: 1.65,
	color: "#1a1a1a",
}

const serif: React.CSSProperties = {
	fontFamily: "Georgia, 'Times New Roman', serif",
}

const paragraph: React.CSSProperties = {
	padding: "0 0 16px 0",
	fontFamily: "Arial, Helvetica, sans-serif",
	fontSize: "14px",
	lineHeight: 1.65,
	color: "#1a1a1a",
}

const link: React.CSSProperties = {
	color: "#1a56db",
	textDecoration: "underline",
}

/**
 * Marks text the sender should fill in before sending — a light highlight
 * on screen, made contentEditable so it can be edited in place. Stripped of
 * its highlight and editability by `handleCopy` before the HTML is copied,
 * so the pasted email carries plain text, not a yellow box.
 */
function Editable({ children }: { children: string }) {
	return (
		<span
			contentEditable
			suppressContentEditableWarning
			data-editable="true"
			title="Click to edit before copying"
			style={{ backgroundColor: "#fff3b0", padding: "0 3px", borderRadius: "2px" }}
		>
			{children}
		</span>
	)
}

export function PartnerEmailPage() {
	const containerRef = useRef<HTMLTableElement>(null)
	const [status, setStatus] = useState<"idle" | "copied" | "manual" | "error">("idle")
	// Starts as the relative path so the server and the first client render
	// match exactly (avoiding a hydration mismatch), then fills in the real
	// origin right after mount so the pasted email carries a working link.
	const [propositionUrl, setPropositionUrl] = useState("/proposition")
	useEffect(() => {
		setPropositionUrl(`${window.location.origin}/proposition`)
	}, [])

	async function handleCopy() {
		const original = containerRef.current
		if (!original) return

		const clone = original.cloneNode(true) as HTMLElement
		clone.querySelectorAll("[data-editable]").forEach((el) => {
			el.removeAttribute("contenteditable")
			el.removeAttribute("data-editable")
			el.removeAttribute("title")
			;(el as HTMLElement).style.backgroundColor = "transparent"
			;(el as HTMLElement).style.borderRadius = ""
		})

		const html = `<table cellpadding="0" cellspacing="0" border="0">${clone.innerHTML}</table>`
		const text = original.innerText

		try {
			if (typeof ClipboardItem === "undefined") throw new Error("ClipboardItem unsupported")
			await navigator.clipboard.write([
				new ClipboardItem({
					"text/html": new Blob([html], { type: "text/html" }),
					"text/plain": new Blob([text], { type: "text/plain" }),
				}),
			])
			setStatus("copied")
		} catch {
			try {
				const range = document.createRange()
				range.selectNodeContents(original)
				const selection = window.getSelection()
				selection?.removeAllRanges()
				selection?.addRange(range)
				setStatus("manual")
			} catch {
				setStatus("error")
			}
		}
	}

	return (
		<main style={{ backgroundColor: "#f3f4f6", minHeight: "100vh", padding: "32px 16px" }}>
			<div style={{ maxWidth: "680px", margin: "0 auto" }}>
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
					<a href="/" style={{ fontSize: "13px", color: "#6b7280", textDecoration: "underline" }}>
						Back to the site
					</a>
					<button
						type="button"
						onClick={handleCopy}
						style={{
							borderRadius: "6px",
							border: "1px solid #d1d5db",
							backgroundColor: "#111827",
							color: "#fff",
							fontSize: "13px",
							fontWeight: 600,
							padding: "8px 16px",
							cursor: "pointer",
						}}
					>
						Copy email
					</button>
				</div>

				<p style={{ fontSize: "13px", color: "#6b7280", margin: "0 0 8px 0" }}>
					Edit the highlighted words below, click <strong>Copy email</strong>, then paste into a new Gmail draft — the
					formatting carries over. If your browser blocks the copy, the text is selected for you; press{" "}
					<kbd style={{ fontFamily: "inherit" }}>Cmd/Ctrl+C</kbd> instead.
				</p>
				{status === "copied" ? (
					<p style={{ fontSize: "13px", color: "#15803d", margin: "0 0 16px 0" }}>Copied. Paste it into a Gmail draft.</p>
				) : status === "manual" ? (
					<p style={{ fontSize: "13px", color: "#b45309", margin: "0 0 16px 0" }}>
						Selected below — press Cmd/Ctrl+C, then paste into Gmail.
					</p>
				) : status === "error" ? (
					<p style={{ fontSize: "13px", color: "#b91c1c", margin: "0 0 16px 0" }}>
						Couldn&apos;t select automatically — select the text below by hand, then copy it.
					</p>
				) : (
					<div style={{ height: "21px" }} />
				)}

				<div style={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "32px" }}>
					<table ref={containerRef} width="100%" cellPadding={0} cellSpacing={0} border={0} style={body}>
						<tbody>
							<tr>
								<td style={{ ...paragraph, paddingBottom: "20px" }}>
									Hi <Editable>there</Editable>,
								</td>
							</tr>
							<tr>
								<td style={paragraph}>
									I&apos;m {CONTACT_NAME}, and I&apos;m building <strong style={serif}>Carepath</strong> — a booking and
									practice platform for independent healthcare practitioners.
								</td>
							</tr>
							<tr>
								<td style={paragraph}>
									In short: each practitioner gets a public profile, real availability, and a workspace for
									appointments, clients and offerings. Clients search one directory across every profession we
									support, rather than finding someone through word of mouth. An administrator can bring a new
									profession onto the platform without new engineering, so it is built to grow across categories,
									not only within one.
								</td>
							</tr>
							<tr>
								<td style={paragraph}>
									I&apos;m reaching out to <Editable>[Company]</Editable> because{" "}
									<Editable>[a short, specific reason this recipient — not a generic prospect — is worth writing to]</Editable>
									, and I think there may be a reason for our paths to cross. I don&apos;t have a specific ask yet —
									I&apos;d rather understand your priorities and see if there is a genuine fit before proposing
									anything.
								</td>
							</tr>
							<tr>
								<td style={paragraph}>
									If you&apos;re open to it, a short call sometime in the next couple of weeks would be great. I&apos;ve
									put together a one-page overview of the product if it&apos;s useful in the meantime:{" "}
									<a href={propositionUrl} style={link}>
										{propositionUrl}
									</a>
									.
								</td>
							</tr>
							<tr>
								<td style={{ ...paragraph, paddingBottom: "24px" }}>Thank you for your time either way.</td>
							</tr>
							<tr>
								<td style={{ ...paragraph, paddingBottom: "2px" }}>{CONTACT_NAME}</td>
							</tr>
							<tr>
								<td style={{ ...paragraph, padding: 0 }}>
									<a href={`mailto:${CONTACT_EMAIL}`} style={link}>
										{CONTACT_EMAIL}
									</a>
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</main>
	)
}
