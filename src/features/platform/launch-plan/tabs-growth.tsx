import { Badge } from "#/components/ui/badge";
import { SITE_ORIGIN } from "#/lib/site";
import { FUNNEL_RATES, TARGETS, TRAFFIC_SOURCES, VISITOR_FUNNEL, expectedBookings, monthlyVisitors, targetsForWeek } from "./data";
import { DEFAULT_OUTREACH, normalizeOutreach, outreachMath, weekRangeLabel, type OutreachInputs } from "./math";
import { Card, CopyButton, Stat, type PlanContext } from "./parts";
import {
	COMMON_QUESTIONS,
	CONTENT_PILLARS,
	ONBOARDING_STEPS,
	PARTNER_IDEAS,
	POSTING_RHYTHM,
	POST_IDEAS,
	PROVIDER_SOURCES,
	READY_CHECKLIST,
	SCRIPTS,
	SOCIAL_GUARDRAILS,
	SOCIAL_PLATFORMS,
	SOCIAL_ROUTINE,
	WEEKLY_THEMES,
} from "./playbooks";

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
	return (
		<div className="h-2 w-full min-w-16 overflow-hidden rounded-full bg-muted" role="img" aria-label={label}>
			<div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
		</div>
	);
}

// ------------------------------------------------------------------ traffic

export function TrafficTab({ ctx }: { ctx: PlanContext }) {
	const last = targetsForWeek(15);
	const maxVisitors = Math.max(...TARGETS.map((target) => target.weeklyVisitors));
	const tagExample = `${SITE_ORIGIN}/?utm_source=instagram&utm_medium=social&utm_campaign=launch-week`;
	return (
		<div className="space-y-4">
			<Card title="Week by week targets" hint={`Visitors build slowly, then faster once providers start sharing. Five thousand visitors in the last four weeks is ${monthlyVisitors(15).toLocaleString("en-IN")} here.`}>
				<div className="overflow-x-auto">
					<table className="w-full min-w-[40rem] text-left text-sm">
						<thead>
							<tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
								<th className="py-2 pr-3 font-medium">Week</th>
								<th className="py-2 pr-3 font-medium">Providers ready</th>
								<th className="py-2 pr-3 font-medium">Visitors a week</th>
								<th className="w-40 py-2 pr-3 font-medium" aria-hidden="true" />
								<th className="py-2 pr-3 font-medium">Bookings</th>
								<th className="py-2 pr-3 font-medium">Followers</th>
								<th className="py-2 font-medium">Waitlist</th>
							</tr>
						</thead>
						<tbody>
							{TARGETS.map((target) => (
								<tr key={target.week} className="border-b border-border/60">
									<td className="py-1.5 pr-3 font-medium">
										{target.week}
										<span className="ml-1 text-xs font-normal text-muted-foreground">{weekRangeLabel(ctx.state.startDate, target.week)?.split(" to ")[0]}</span>
									</td>
									<td className="py-1.5 pr-3">{target.providersReady}</td>
									<td className="py-1.5 pr-3">{target.weeklyVisitors.toLocaleString("en-IN")}</td>
									<td className="py-1.5 pr-3">
										<Bar value={target.weeklyVisitors} max={maxVisitors} label={`${target.weeklyVisitors} visitors in week ${target.week}`} />
									</td>
									<td className="py-1.5 pr-3">{target.weeklyBookings}</td>
									<td className="py-1.5 pr-3">{target.followers.toLocaleString("en-IN")}</td>
									<td className="py-1.5">{target.waitlist}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</Card>

			<Card title="Where the visitors come from" hint="The mix at week 15. Provider-shared links are the main lever because every ready provider brings their own clients.">
				<ul className="space-y-3">
					{TRAFFIC_SOURCES.map((source) => (
						<li key={source.source}>
							<div className="flex items-baseline justify-between gap-2 text-sm">
								<span className="font-medium">{source.source}</span>
								<span>{source.share}%</span>
							</div>
							<Bar value={source.share} max={40} label={`${source.share} percent`} />
							<p className="mt-1 text-sm text-muted-foreground">{source.how}</p>
						</li>
					))}
				</ul>
			</Card>

			<Card title="From visitor to booking" hint="The rates the plan assumes. If real numbers are far from these, change the plan, not just the effort.">
				<ol className="grid gap-2 sm:grid-cols-4">
					{VISITOR_FUNNEL.map((step) => (
						<li key={step.step} className="rounded-xl border border-border p-3">
							<p className="text-sm font-medium">{step.step}</p>
							<p className="text-xs text-muted-foreground">{step.detail}</p>
						</li>
					))}
				</ol>
				<p className="mt-3 text-sm">
					In week 15: {last.weeklyVisitors.toLocaleString("en-IN")} visitors → about {Math.round(last.weeklyVisitors * FUNNEL_RATES.profileView)} profile views → about{" "}
					{Math.round(last.weeklyVisitors * FUNNEL_RATES.profileView * FUNNEL_RATES.tapBook)} taps on Book → about {Math.round(expectedBookings(last.weeklyVisitors))} bookings.
				</p>
			</Card>

			<Card title="Tag every link you share" hint="Without a tag you cannot tell which post, partner or provider brought a visitor.">
				<p className="text-sm">Use the same three parts every time: where from, what kind, and which campaign.</p>
				<pre className="mt-2 overflow-x-auto rounded-lg bg-muted p-3 text-xs">{tagExample}</pre>
				<div className="mt-2 flex flex-wrap items-center gap-2">
					<CopyButton ctx={ctx} id="utm" text={tagExample} label="Copy example" />
					<span className="text-xs text-muted-foreground">Sources: instagram, whatsapp, linkedin, provider-NAME, partner-NAME. Mediums: social, referral, qr.</span>
				</div>
			</Card>

			<Card title="The provider share kit" hint="Built in week 4. Each ready provider gets one, and it is the main way visitors arrive.">
				<ul className="list-disc space-y-1 pl-5 text-sm">
					<li>Their personal link, tagged with their name</li>
					<li>A QR code for the clinic desk, appointment cards and Instagram bio</li>
					<li>A ready-made WhatsApp message to send to existing clients</li>
					<li>An Instagram story template with their photo and link</li>
					<li>A one-line bio they can paste anywhere</li>
				</ul>
			</Card>

			<Card title="The Monday review: six questions" hint="Thirty minutes, every Monday, from week 7.">
				<ol className="list-decimal space-y-1 pl-5 text-sm">
					<li>How many visitors came, and from which source?</li>
					<li>How many opened a profile, tapped Book and completed a booking?</li>
					<li>How many new providers applied, went live and dropped off?</li>
					<li>Which bug or complaint came up most?</li>
					<li>Which post or partner brought the most visitors?</li>
					<li>What is the one thing to change this week?</li>
				</ol>
			</Card>
		</div>
	);
}

// ---------------------------------------------------------------- providers

function NumberField({ label, value, onChange, suffix, step = 1 }: { label: string; value: number; onChange: (value: number) => void; suffix?: string; step?: number }) {
	return (
		<label className="block text-sm">
			<span className="font-medium">{label}</span>
			<span className="mt-1 flex items-center gap-2">
				<input
					type="number"
					inputMode="decimal"
					step={step}
					className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
					value={Number.isFinite(value) ? value : ""}
					onChange={(event) => {
						const typed = Number(event.target.value);
						if (event.target.value !== "" && Number.isFinite(typed)) onChange(typed);
					}}
				/>
				{suffix ? <span className="text-xs text-muted-foreground">{suffix}</span> : null}
			</span>
		</label>
	);
}

export function ProvidersTab({ ctx }: { ctx: PlanContext }) {
	const inputs = ctx.state.outreach;
	const result = outreachMath(inputs);
	const set = (patch: Partial<OutreachInputs>) => ctx.update((previous) => ({ ...previous, outreach: normalizeOutreach({ ...previous.outreach, ...patch }) }));
	const percent = (fraction: number) => Math.round(fraction * 100);
	return (
		<div className="space-y-4">
			<Card title="What counts as a provider who is ready" hint="Only ready profiles count toward the 100. Today 3 of 24 are.">
				<ul className="space-y-1 text-sm">
					{READY_CHECKLIST.map((item) => (
						<li key={item} className="flex gap-2">
							<span aria-hidden="true">✓</span>
							<span>{item}</span>
						</li>
					))}
				</ul>
			</Card>

			<Card title="How many people to contact" hint="Change the numbers to match what you actually see. Saved in this browser.">
				<div className="grid gap-3 sm:grid-cols-3">
					<NumberField label="Providers wanted" value={inputs.target} onChange={(target) => set({ target })} />
					<NumberField label="Providers you already have" value={inputs.existing} onChange={(existing) => set({ existing })} />
					<NumberField label="Weeks left to recruit" value={inputs.outreachWeeks} onChange={(outreachWeeks) => set({ outreachWeeks })} />
					<NumberField label="Arrive by introduction" value={percent(inputs.referralShare)} suffix="%" onChange={(value) => set({ referralShare: value / 100 })} />
					<NumberField label="Contacted who reply" value={percent(inputs.contactToReply)} suffix="%" onChange={(value) => set({ contactToReply: value / 100 })} />
					<NumberField label="Replies who take a demo" value={percent(inputs.replyToDemo)} suffix="%" onChange={(value) => set({ replyToDemo: value / 100 })} />
					<NumberField label="Demos who apply" value={percent(inputs.demoToApply)} suffix="%" onChange={(value) => set({ demoToApply: value / 100 })} />
					<NumberField label="Applicants who go live" value={percent(inputs.applyToLive)} suffix="%" onChange={(value) => set({ applyToLive: value / 100 })} />
					<div className="flex items-end">
						<button type="button" className="text-sm underline underline-offset-4" onClick={() => set({ ...DEFAULT_OUTREACH })}>
							Reset to the plan's numbers
						</button>
					</div>
				</div>
				<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-live="polite">
					<Stat value={result.contactsPerWeek} label="people to contact a week" note={`${result.contactsTotal} in total`} />
					<Stat value={result.demosPerWeek} label="demos a week" note={`${result.repliesPerWeek} replies`} />
					<Stat value={result.wentLivePerWeek} label="go live a week from outreach" note={`${result.referralsPerWeek} more from introductions`} />
					<Stat value={result.newProviders} label="new providers needed" note={`${result.fromOutreach} by outreach, ${result.fromReferrals} by introduction`} />
				</div>
				<p className="mt-3 text-sm text-muted-foreground">
					About {Math.max(1, Math.round(result.contactsPerWeek / 5))} messages a working day. If that is more than you can do alongside everything else, raise the share that
					arrives by introduction, or move the target out.
				</p>
			</Card>

			<Card title="Ready providers by week" hint="The target, with the existing 24 brought up to ready by week 3.">
				<ul className="flex flex-wrap gap-1.5">
					{TARGETS.map((target) => (
						<li key={target.week}>
							<Badge variant="outline">
								W{target.week}: {target.providersReady}
							</Badge>
						</li>
					))}
				</ul>
			</Card>

			<Card title="From first message to live profile" hint="Nine steps, with a time for each.">
				<ol className="space-y-2">
					{ONBOARDING_STEPS.map((step, index) => (
						<li key={step.step} className="rounded-xl border border-border p-3">
							<div className="flex flex-wrap items-baseline justify-between gap-2">
								<p className="text-sm font-medium">
									{index + 1}. {step.step}
								</p>
								<span className="text-xs text-muted-foreground">
									{step.owner === "you" ? "You" : "The provider"} · {step.target}
								</span>
							</div>
							<p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
						</li>
					))}
				</ol>
			</Card>

			<Card title="Scripts you can copy" hint="Fill in the square brackets before you send.">
				<div className="space-y-3">
					{SCRIPTS.map((script) => (
						<div key={script.id} className="rounded-xl border border-border p-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="text-sm font-medium">{script.title}</p>
								<CopyButton ctx={ctx} id={`script-${script.id}`} text={script.text} />
							</div>
							<p className="text-xs text-muted-foreground">{script.when}</p>
							<p className="mt-2 whitespace-pre-wrap text-sm">{script.text}</p>
						</div>
					))}
				</div>
			</Card>

			<Card title="Where to find providers">
				<ul className="list-disc space-y-1 pl-5 text-sm">
					{PROVIDER_SOURCES.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			</Card>

			<Card title="Questions providers ask, and answers">
				<dl className="space-y-3">
					{COMMON_QUESTIONS.map((entry) => (
						<div key={entry.question}>
							<dt className="text-sm font-medium">{entry.question}</dt>
							<dd className="text-sm text-muted-foreground">{entry.answer}</dd>
						</div>
					))}
				</dl>
			</Card>
		</div>
	);
}

// ------------------------------------------------------------------- social

export function SocialTab({ ctx }: { ctx: PlanContext }) {
	return (
		<div className="space-y-4">
			<Card title="Where to post" hint="Four channels, one main. Do not add a fifth.">
				<ul className="space-y-2">
					{SOCIAL_PLATFORMS.map((platform) => (
						<li key={platform.name} className="rounded-xl border border-border p-3">
							<p className="text-sm font-medium">
								{platform.name} <span className="font-normal text-muted-foreground">· {platform.role}</span>
							</p>
							<p className="text-sm text-muted-foreground">{platform.detail}</p>
						</li>
					))}
				</ul>
			</Card>

			<Card title="What to post" hint="Five kinds of post, in these proportions.">
				<ul className="space-y-3">
					{CONTENT_PILLARS.map((pillar) => (
						<li key={pillar.name}>
							<div className="flex items-baseline justify-between gap-2 text-sm">
								<span className="font-medium">{pillar.name}</span>
								<span>{pillar.share}%</span>
							</div>
							<Bar value={pillar.share} max={40} label={`${pillar.share} percent`} />
							<p className="mt-1 text-sm text-muted-foreground">{pillar.idea}</p>
						</li>
					))}
				</ul>
			</Card>

			<Card title="How often" hint="Posts a week, by phase.">
				<ul className="space-y-2 text-sm">
					{POSTING_RHYTHM.map((entry) => (
						<li key={entry.phase} className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-border p-3">
							<span className="font-medium">{entry.phase}</span>
							<span>{entry.perWeek}</span>
							<span className="w-full text-muted-foreground">{entry.note}</span>
						</li>
					))}
				</ul>
			</Card>

			<Card title="A theme for every week">
				<div className="overflow-x-auto">
					<table className="w-full min-w-[32rem] text-left text-sm">
						<tbody>
							{WEEKLY_THEMES.map((entry) => {
								const range = weekRangeLabel(ctx.state.startDate, entry.week);
								return (
									<tr key={entry.week} className="border-b border-border/60 align-top">
										<td className="py-2 pr-3 font-medium">
											Week {entry.week}
											{range ? <span className="block text-xs font-normal text-muted-foreground">{range}</span> : null}
										</td>
										<td className="py-2 pr-3 font-medium">{entry.theme}</td>
										<td className="py-2 text-muted-foreground">{entry.hook}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</Card>

			<Card title="Fifteen post ideas to start with">
				<ol className="list-decimal space-y-1 pl-5 text-sm">
					{POST_IDEAS.map((idea) => (
						<li key={idea}>{idea}</li>
					))}
				</ol>
				<div className="mt-3">
					<CopyButton ctx={ctx} id="ideas" text={POST_IDEAS.map((idea, index) => `${index + 1}. ${idea}`).join("\n")} label="Copy all ideas" />
				</div>
			</Card>

			<Card title="A routine one person can keep" hint="About four hours a week in total.">
				<ul className="space-y-2 text-sm">
					{SOCIAL_ROUTINE.map((entry) => (
						<li key={entry.when} className="rounded-xl border border-border p-3">
							<p className="font-medium">{entry.when}</p>
							<p className="text-muted-foreground">{entry.what}</p>
						</li>
					))}
				</ul>
			</Card>

			<Card title="Partners to approach" hint="Start with two. Offer something they can use, not just a link.">
				<ul className="space-y-2 text-sm">
					{PARTNER_IDEAS.map((partner) => (
						<li key={partner.who}>
							<span className="font-medium">{partner.who}:</span> <span className="text-muted-foreground">{partner.offer}</span>
						</li>
					))}
				</ul>
			</Card>

			<Card title="Rules for health content" hint="Keep these next to you when you write.">
				<ul className="list-disc space-y-1.5 pl-5 text-sm">
					{SOCIAL_GUARDRAILS.map((rule) => (
						<li key={rule}>{rule}</li>
					))}
				</ul>
			</Card>
		</div>
	);
}
