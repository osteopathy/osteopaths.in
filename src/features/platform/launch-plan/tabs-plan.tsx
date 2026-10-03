import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	CATEGORY_LABELS,
	GOALS,
	MILESTONES,
	PHASES,
	PREP_CATEGORIES,
	STARTING_POINT,
	TASKS,
	monthlyVisitors,
	phaseOf,
	targetsForWeek,
	tasksForWeek,
} from "./data";
import { progressOf } from "./export";
import { currentWeek, weekRangeLabel } from "./math";
import { Card, ProgressBar, Stat, TaskList, filterTasks, type PlanContext } from "./parts";
import { withMet, type PlanState } from "./storage";

function todayString() {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function OverviewTab({ ctx, goTo }: { ctx: PlanContext; goTo: (tab: "preparation" | "weeks" | "milestones") => void }) {
	const { state } = ctx;
	const overall = progressOf(state);
	const week = currentWeek(state.startDate, todayString());
	const thisWeek = week ? tasksForWeek(week) : [];
	return (
		<div className="space-y-4">
			<Card title="Where you start" hint={`What the database showed on ${STARTING_POINT.checkedOn}. The plan is built from these numbers.`}>
				<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
					<Stat value={STARTING_POINT.providers} label="providers" note={`${STARTING_POINT.public} public, ${STARTING_POINT.unlisted} unlisted, ${STARTING_POINT.private} private`} />
					<Stat value={STARTING_POINT.bookableToday} label="can be booked today" note="An Offering and weekly hours" />
					<Stat value={STARTING_POINT.fullyReady} label="fully ready" note="Photo, bio, Offering and hours" />
					<Stat value={STARTING_POINT.testimonials} label="testimonials" note={`${STARTING_POINT.articles} articles, ${STARTING_POINT.appointments} appointments in all`} />
				</div>
				<p className="mt-3 text-sm text-muted-foreground">
					{STARTING_POINT.withPhoto} of {STARTING_POINT.providers} have a photo and {STARTING_POINT.providers - STARTING_POINT.withOffering} have no Offering, so most of the
					first three weeks is making the existing profiles ready, before recruiting new providers. Providers sit in many cities: the most are in{" "}
					{STARTING_POINT.topCities.map((entry) => `${entry.city} (${entry.providers})`).join(", ")}.
				</p>
			</Card>

			<Card title="Where you want to be in 15 weeks" hint={`${GOALS.budget}. ${GOALS.team}.`}>
				<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
					<Stat value={GOALS.providers} label="providers ready to take bookings" />
					<Stat value={GOALS.monthlyVisitors.toLocaleString("en-IN")} label="visitors a month" note={`${targetsForWeek(15).weeklyVisitors.toLocaleString("en-IN")} in week 15`} />
					<Stat value={targetsForWeek(15).weeklyBookings} label="bookings a week" />
					<Stat value={state.city} label="launch city" note="Change it above" />
				</div>
			</Card>

			<Card title="Your progress">
				<div className="space-y-3">
					<ProgressBar done={overall.done} total={overall.total} label="All tasks" />
					<ProgressBar done={overall.mustDone} total={overall.mustTotal} label="Must-have tasks" />
				</div>
				{week ? (
					<div className="mt-4">
						<p className="text-sm font-medium">
							This week is week {week}: {phaseOf(week).name}
						</p>
						<div className="mt-2">
							<TaskList tasks={filterTasks(thisWeek, state)} ctx={ctx} />
						</div>
					</div>
				) : (
					<p className="mt-4 text-sm text-muted-foreground">Choose the day week 1 starts (above) to see this week's tasks and the dates for every week.</p>
				)}
			</Card>

			<Card title="The five phases">
				<ol className="space-y-3">
					{PHASES.map((phase) => {
						const tasks = TASKS.filter((entry) => entry.week >= phase.weeks[0] && entry.week <= phase.weeks[1]);
						const progress = progressOf(state, tasks);
						return (
							<li key={phase.id} className="rounded-xl border border-border p-3">
								<div className="flex flex-wrap items-baseline justify-between gap-2">
									<p className="font-medium">
										{phase.name} <span className="text-sm font-normal text-muted-foreground">weeks {phase.weeks[0]} to {phase.weeks[1]}</span>
									</p>
									<Badge variant="outline">{targetsForWeek(phase.weeks[1]).providersReady} providers by the end</Badge>
								</div>
								<p className="mt-1 text-sm text-muted-foreground">{phase.goal}</p>
								<div className="mt-2">
									<ProgressBar done={progress.done} total={progress.total} />
								</div>
							</li>
						);
					})}
				</ol>
				<div className="mt-3 flex flex-wrap gap-2">
					<Button type="button" size="sm" variant="outline" onClick={() => goTo("preparation")}>
						Open the preparation list
					</Button>
					<Button type="button" size="sm" variant="outline" onClick={() => goTo("weeks")}>
						Open the week by week plan
					</Button>
					<Button type="button" size="sm" variant="outline" onClick={() => goTo("milestones")}>
						Open the milestones
					</Button>
				</div>
			</Card>
		</div>
	);
}

export function PreparationTab({ ctx }: { ctx: PlanContext }) {
	const prep = TASKS.filter((task) => task.prep);
	const progress = progressOf(ctx.state, prep);
	return (
		<div className="space-y-4">
			<Card title="Clean-launch preparation" hint="Everything to settle in weeks 1 to 3, before you tell anyone about the launch. Tick each one off.">
				<ProgressBar done={progress.done} total={progress.total} label="Preparation done" />
			</Card>
			{PREP_CATEGORIES.map((category) => {
				const tasks = prep.filter((task) => task.category === category);
				if (tasks.length === 0) return null;
				const shown = filterTasks(tasks, ctx.state);
				const part = progressOf(ctx.state, tasks);
				return (
					<Card key={category} title={CATEGORY_LABELS[category]} hint={`${part.done} of ${part.total} done`}>
						<TaskList tasks={shown} ctx={ctx} />
					</Card>
				);
			})}
		</div>
	);
}

export function WeeksTab({ ctx }: { ctx: PlanContext }) {
	const { state, update } = ctx;
	const open = new Set(state.view.openWeeks);
	const current = currentWeek(state.startDate, todayString());
	const setOpen = (weeks: number[]) => update((previous) => ({ ...previous, view: { ...previous.view, openWeeks: weeks } }));
	return (
		<div className="space-y-3">
			<div className="flex flex-wrap gap-2">
				<Button type="button" size="sm" variant="outline" onClick={() => setOpen(Array.from({ length: 15 }, (_, index) => index + 1))}>
					Expand all weeks
				</Button>
				<Button type="button" size="sm" variant="outline" onClick={() => setOpen([])}>
					Collapse all
				</Button>
			</div>
			{Array.from({ length: 15 }, (_, index) => index + 1).map((week) => {
				const tasks = tasksForWeek(week);
				const progress = progressOf(state, tasks);
				const target = targetsForWeek(week);
				const range = weekRangeLabel(state.startDate, week);
				return (
					<details
						key={week}
						className={`rounded-2xl border bg-card p-4 shadow-sm ${current === week ? "border-primary" : "border-border"}`}
						open={open.has(week)}
						onToggle={(event) => {
							const isOpen = event.currentTarget.open;
							setOpen(isOpen ? [...new Set([...state.view.openWeeks, week])] : state.view.openWeeks.filter((entry) => entry !== week));
						}}
					>
						<summary className="cursor-pointer">
							<span className="text-base font-semibold">Week {week}</span>
							<span className="ml-2 text-sm text-muted-foreground">
								{phaseOf(week).name}
								{range ? ` · ${range}` : ""}
							</span>
							{current === week ? <Badge className="ml-2">This week</Badge> : null}
							<span className="ml-2 text-xs text-muted-foreground">
								{progress.done} of {progress.total} done
							</span>
						</summary>
						<div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
							<span className="rounded-lg bg-muted px-2 py-1">{target.providersReady} providers ready</span>
							<span className="rounded-lg bg-muted px-2 py-1">{target.weeklyVisitors.toLocaleString("en-IN")} visitors</span>
							<span className="rounded-lg bg-muted px-2 py-1">{target.weeklyBookings} bookings</span>
							<span className="rounded-lg bg-muted px-2 py-1">{target.followers.toLocaleString("en-IN")} followers</span>
							<span className="rounded-lg bg-muted px-2 py-1">{target.waitlist} on waitlist</span>
						</div>
						<div className="mt-3">
							<TaskList tasks={filterTasks(tasks, state)} ctx={ctx} />
						</div>
					</details>
				);
			})}
		</div>
	);
}

function milestonePassed(state: PlanState, id: string, count: number) {
	return Array.from({ length: count }, (_, index) => index).every((index) => state.met[`${id}:${index}`]);
}

export function MilestonesTab({ ctx }: { ctx: PlanContext }) {
	const { state, update } = ctx;
	return (
		<div className="space-y-4">
			<Card title="Milestones" hint="Six checkpoints. Tick each criterion when it is really true. The one marked go or no-go decides whether you open to the public.">
				<p className="text-sm text-muted-foreground">
					{MILESTONES.filter((milestone) => milestonePassed(state, milestone.id, milestone.criteria.length)).length} of {MILESTONES.length} passed
				</p>
			</Card>
			{MILESTONES.map((milestone) => {
				const passed = milestonePassed(state, milestone.id, milestone.criteria.length);
				const range = weekRangeLabel(state.startDate, milestone.week);
				return (
					<section key={milestone.id} className={`rounded-2xl border bg-card p-4 shadow-sm ${passed ? "border-emerald-500/50" : "border-border"}`}>
						<div className="flex flex-wrap items-baseline justify-between gap-2">
							<h3 className="text-base font-semibold">
								Week {milestone.week}: {milestone.title}
							</h3>
							<div className="flex flex-wrap gap-1.5">
								{milestone.gate ? <Badge>Go or no-go for the public launch</Badge> : null}
								{passed ? <Badge variant="secondary">Passed</Badge> : <Badge variant="outline">Not yet</Badge>}
							</div>
						</div>
						{range ? <p className="mt-0.5 text-xs text-muted-foreground">{range}</p> : null}
						<ul className="mt-3 space-y-2">
							{milestone.criteria.map((criterion, index) => {
								const key = `${milestone.id}:${index}`;
								return (
									<li key={key} className="flex items-start gap-3">
										<input
											id={`criterion-${key}`}
											type="checkbox"
											className="mt-1 size-4 shrink-0"
											checked={Boolean(state.met[key])}
											onChange={(event) => update((previous) => withMet(previous, key, event.target.checked))}
										/>
										<label htmlFor={`criterion-${key}`} className="cursor-pointer text-sm">
											{criterion}
										</label>
									</li>
								);
							})}
						</ul>
						<p className="mt-3 text-xs text-muted-foreground">
							Visitors over the four weeks to here: {monthlyVisitors(milestone.week).toLocaleString("en-IN")}.
						</p>
					</section>
				);
			})}
		</div>
	);
}
