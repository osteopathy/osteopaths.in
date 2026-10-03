import type { ReactNode } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { CATEGORY_LABELS, type Task } from "./data";
import { MAX_NOTE_LENGTH, withDone, withNote, type PlanState } from "./storage";

/** What every tab needs: the saved plan, a way to change it, and a way to copy text. */
export type PlanContext = {
	state: PlanState;
	update: (change: (previous: PlanState) => PlanState) => void;
	copy: (key: string, text: string) => void;
	copied: string | null;
};

export function ProgressBar({ done, total, label }: { done: number; total: number; label?: string }) {
	const percent = total === 0 ? 0 : Math.round((done / total) * 100);
	return (
		<div>
			<div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
				<span>{label}</span>
				<span>
					{done} of {total} · {percent}%
				</span>
			</div>
			<div className="mt-1 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
				<div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
			</div>
		</div>
	);
}

export function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
	return (
		<section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
			<h3 className="text-base font-semibold">{title}</h3>
			{hint ? <p className="mt-1 text-sm text-muted-foreground">{hint}</p> : null}
			<div className="mt-3">{children}</div>
		</section>
	);
}

export function Stat({ value, label, note }: { value: string | number; label: string; note?: string }) {
	return (
		<div className="rounded-xl border border-border p-3">
			<p className="text-2xl font-semibold">{value}</p>
			<p className="text-sm">{label}</p>
			{note ? <p className="mt-0.5 text-xs text-muted-foreground">{note}</p> : null}
		</div>
	);
}

export function CopyButton({ ctx, id, text, label = "Copy" }: { ctx: PlanContext; id: string; text: string; label?: string }) {
	return (
		<Button type="button" variant="outline" size="sm" onClick={() => ctx.copy(id, text)}>
			{ctx.copied === id ? "Copied" : label}
		</Button>
	);
}

export function TaskRow({ task, ctx }: { task: Task; ctx: PlanContext }) {
	const done = Boolean(ctx.state.done[task.id]);
	const note = ctx.state.notes[task.id] ?? "";
	return (
		<li className="rounded-xl border border-border bg-background p-3">
			<div className="flex items-start gap-3">
				<input
					id={`task-${task.id}`}
					type="checkbox"
					className="mt-1 size-4 shrink-0"
					checked={done}
					onChange={(event) => ctx.update((previous) => withDone(previous, task.id, event.target.checked))}
				/>
				<div className="min-w-0 flex-1">
					<label htmlFor={`task-${task.id}`} className={`cursor-pointer text-sm font-medium ${done ? "text-muted-foreground line-through" : ""}`}>
						{task.title}
					</label>
					<div className="mt-1 flex flex-wrap gap-1.5">
						<Badge variant={task.priority === "must" ? "default" : "outline"}>{task.priority === "must" ? "Must" : "Should"}</Badge>
						<Badge variant="outline">{CATEGORY_LABELS[task.category]}</Badge>
						{task.owner === "helper" ? <Badge variant="secondary">Can hand off</Badge> : null}
						{note ? <Badge variant="secondary">Has notes</Badge> : null}
					</div>
					<details className="mt-2">
						<summary className="cursor-pointer text-xs font-medium underline-offset-4 hover:underline">Details and notes</summary>
						<p className="mt-2 text-sm text-muted-foreground">{task.detail}</p>
						<label htmlFor={`note-${task.id}`} className="mt-2 block text-xs font-medium">
							Your notes
						</label>
						<textarea
							id={`note-${task.id}`}
							className="mt-1 min-h-14 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
							placeholder="Who, when, what you decided. Saved in this browser."
							maxLength={MAX_NOTE_LENGTH}
							value={note}
							onChange={(event) => ctx.update((previous) => withNote(previous, task.id, event.target.value))}
						/>
					</details>
				</div>
			</div>
		</li>
	);
}

export function TaskList({ tasks, ctx }: { tasks: Task[]; ctx: PlanContext }) {
	if (tasks.length === 0) return <p className="text-sm text-muted-foreground">Nothing here with these filters.</p>;
	return (
		<ul className="space-y-2">
			{tasks.map((task) => (
				<TaskRow key={task.id} task={task} ctx={ctx} />
			))}
		</ul>
	);
}

/** Applies the filters at the top of the page to a list of tasks. */
export function filterTasks(tasks: Task[], state: PlanState): Task[] {
	const { onlyOpen, owner, category } = state.view;
	return tasks.filter(
		(task) => (!onlyOpen || !state.done[task.id]) && (owner === "all" || task.owner === owner) && (category === "all" || task.category === category),
	);
}
