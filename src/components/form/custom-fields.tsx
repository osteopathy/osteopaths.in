import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "#/components/ui/button"
import { Checkbox } from "#/components/ui/checkbox"
import { Input } from "#/components/ui/input"
import { cn } from "#/lib/utils"

type DayCode = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"

type ScheduleSlot = {
	start: string
	end: string
}

type ScheduleValue = {
	timezone: string
	weekly: Record<DayCode, ScheduleSlot[]>
	dateOverrides: Array<unknown>
	bufferBefore: number
	bufferAfter: number
}

type ScheduleField = {
	id?: string
	name: string
	className?: string
	value: unknown
	onBlur: React.FocusEventHandler<HTMLElement>
	onValueChange: (value: unknown) => void
	"aria-describedby"?: string
}

const DAY_ORDER: DayCode[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const EMPTY_SCHEDULE: ScheduleValue = {
	timezone: "Asia/Kolkata",
	weekly: {
		Mon: [],
		Tue: [],
		Wed: [],
		Thu: [],
		Fri: [],
		Sat: [],
		Sun: [],
	},
	dateOverrides: [],
	bufferBefore: 0,
	bufferAfter: 0,
}

function cloneSchedule(value: ScheduleValue): ScheduleValue {
	return {
		...value,
		weekly: Object.fromEntries(
			DAY_ORDER.map((day) => [
				day,
				(value.weekly[day] ?? []).map((slot) => ({ ...slot })),
			]),
		) as ScheduleValue["weekly"],
		dateOverrides: [...value.dateOverrides],
	}
}

function normalizeSchedule(value: unknown): ScheduleValue {
	if (!value || typeof value !== "object") {
		return cloneSchedule(EMPTY_SCHEDULE)
	}

	const candidate = value as Partial<ScheduleValue>
	return {
		timezone: typeof candidate.timezone === "string" && candidate.timezone ? candidate.timezone : EMPTY_SCHEDULE.timezone,
		weekly: DAY_ORDER.reduce((acc, day) => {
			const slots = Array.isArray(candidate.weekly?.[day]) ? candidate.weekly?.[day] : []
			acc[day] = slots
				.filter((slot): slot is ScheduleSlot => Boolean(slot) && typeof slot === "object")
				.map((slot) => ({
					start: typeof slot.start === "string" ? slot.start : "09:00",
					end: typeof slot.end === "string" ? slot.end : "17:00",
				}))
			return acc
		}, {} as ScheduleValue["weekly"]),
		dateOverrides: Array.isArray(candidate.dateOverrides) ? candidate.dateOverrides : [],
		bufferBefore: typeof candidate.bufferBefore === "number" ? candidate.bufferBefore : 0,
		bufferAfter: typeof candidate.bufferAfter === "number" ? candidate.bufferAfter : 0,
	}
}

function nextEnabledSlots(existing: ScheduleSlot[]) {
	return existing.length > 0 ? existing : [{ start: "09:00", end: "17:00" }]
}

export function ScheduleInput({
	id,
	className,
	value,
	onBlur,
	onValueChange,
	"aria-describedby": ariaDescribedBy,
}: ScheduleField) {
	const schedule = normalizeSchedule(value)

	function updateSchedule(mutator: (draft: ScheduleValue) => void) {
		const draft = cloneSchedule(schedule)
		mutator(draft)
		onValueChange(draft)
	}

	return (
		<div id={id} className={cn("flex w-full flex-col gap-5 rounded-2xl border border-border/60 bg-muted/20 p-4", className)} aria-describedby={ariaDescribedBy}>
			<div className="grid gap-4 sm:grid-cols-3">
				<div className="flex flex-col gap-2">
					<label className="text-sm font-medium text-foreground">Timezone</label>
					<Input
						value={schedule.timezone}
						onChange={(e) => updateSchedule((draft) => {
							draft.timezone = e.currentTarget.value
						})}
						onBlur={onBlur}
						placeholder="Asia/Kolkata"
					/>
				</div>
				<div className="flex flex-col gap-2">
					<label className="text-sm font-medium text-foreground">Buffer before (min)</label>
					<Input
						type="number"
						value={schedule.bufferBefore}
						onChange={(e) => updateSchedule((draft) => {
							draft.bufferBefore = Number.isNaN(e.currentTarget.valueAsNumber) ? 0 : e.currentTarget.valueAsNumber
						})}
						onBlur={onBlur}
						min={0}
					/>
				</div>
				<div className="flex flex-col gap-2">
					<label className="text-sm font-medium text-foreground">Buffer after (min)</label>
					<Input
						type="number"
						value={schedule.bufferAfter}
						onChange={(e) => updateSchedule((draft) => {
							draft.bufferAfter = Number.isNaN(e.currentTarget.valueAsNumber) ? 0 : e.currentTarget.valueAsNumber
						})}
						onBlur={onBlur}
						min={0}
					/>
				</div>
			</div>

			<div className="flex flex-col gap-3">
				{DAY_ORDER.map((day) => {
					const slots = schedule.weekly[day] ?? []
					const enabled = slots.length > 0
					return (
						<div key={day} className="rounded-xl border border-border/60 bg-background/70 p-4">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<label className="flex items-center gap-3 text-sm font-medium text-foreground">
									<Checkbox
										checked={enabled}
										onCheckedChange={(checked) => updateSchedule((draft) => {
											draft.weekly[day] = checked === true ? nextEnabledSlots(draft.weekly[day]) : []
										})}
										onBlur={onBlur}
									/>
									<span>{day}</span>
								</label>
								{enabled ? (
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => updateSchedule((draft) => {
											draft.weekly[day].push({ start: "09:00", end: "17:00" })
										})}
									>
										Add slot
									</Button>
								) : (
									<span className="text-xs text-muted-foreground">Unavailable</span>
								)}
							</div>

							{enabled ? (
								<div className="mt-3 flex flex-col gap-3">
									{slots.map((slot, index) => (
										<div key={`${day}-${index}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
											<Input
												type="time"
												value={slot.start}
												onChange={(e) => updateSchedule((draft) => {
													draft.weekly[day][index] = { ...draft.weekly[day][index], start: e.currentTarget.value }
												})}
												onBlur={onBlur}
											/>
											<Input
												type="time"
												value={slot.end}
												onChange={(e) => updateSchedule((draft) => {
													draft.weekly[day][index] = { ...draft.weekly[day][index], end: e.currentTarget.value }
												})}
												onBlur={onBlur}
											/>
											<Button
												type="button"
												variant="ghost"
												size="sm"
												onClick={() => updateSchedule((draft) => {
													draft.weekly[day].splice(index, 1)
												})}
											>
												Remove
											</Button>
										</div>
									))}
								</div>
							) : null}
						</div>
					)
				})}
			</div>
		</div>
	)
}
