UPDATE `service_provider_weekly_hours`
SET `location_id` = (
	SELECT `id`
	FROM `service_provider_practice_location`
	WHERE `service_provider_id` = `service_provider_weekly_hours`.`service_provider_id`
		AND `is_primary` = true
)
WHERE `location_id` IS NULL;--> statement-breakpoint

UPDATE `service_provider_date_wise_schedule`
SET `location_id` = (
	SELECT `id`
	FROM `service_provider_practice_location`
	WHERE `service_provider_id` = `service_provider_date_wise_schedule`.`service_provider_id`
		AND `is_primary` = true
)
WHERE `disabled` = false AND `location_id` IS NULL;--> statement-breakpoint

UPDATE `service_provider_date_wise_schedule`
SET `location_id` = NULL, `start_time` = NULL, `end_time` = NULL
WHERE `disabled` = true;--> statement-breakpoint

UPDATE `service_provider_weekly_hours`
SET
	`start_time` = printf(
		'%02d:%02d',
		CAST(substr(`start_time`, 1, instr(`start_time`, ':') - 1) AS integer),
		CAST(substr(`start_time`, instr(`start_time`, ':') + 1) AS integer)
	),
	`end_time` = printf(
		'%02d:%02d',
		CAST(substr(`end_time`, 1, instr(`end_time`, ':') - 1) AS integer),
		CAST(substr(`end_time`, instr(`end_time`, ':') + 1) AS integer)
	)
WHERE instr(`start_time`, ':') > 1 AND instr(`end_time`, ':') > 1;--> statement-breakpoint

UPDATE `service_provider_date_wise_schedule`
SET
	`start_time` = printf(
		'%02d:%02d',
		CAST(substr(`start_time`, 1, instr(`start_time`, ':') - 1) AS integer),
		CAST(substr(`start_time`, instr(`start_time`, ':') + 1) AS integer)
	),
	`end_time` = printf(
		'%02d:%02d',
		CAST(substr(`end_time`, 1, instr(`end_time`, ':') - 1) AS integer),
		CAST(substr(`end_time`, instr(`end_time`, ':') + 1) AS integer)
	)
WHERE `disabled` = false
	AND instr(`start_time`, ':') > 1
	AND instr(`end_time`, ':') > 1;--> statement-breakpoint

CREATE TABLE `service_provider_weekly_hours_new` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`location_id` text NOT NULL,
	`weekday` text NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT `service_provider_weekly_hours_valid_interval` CHECK (
		(CAST(substr(`start_time`, 1, instr(`start_time`, ':') - 1) AS integer) * 60
			+ CAST(substr(`start_time`, instr(`start_time`, ':') + 1) AS integer))
		<
		(CAST(substr(`end_time`, 1, instr(`end_time`, ':') - 1) AS integer) * 60
			+ CAST(substr(`end_time`, instr(`end_time`, ':') + 1) AS integer))
	),
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`location_id`) REFERENCES `service_provider_practice_location`(`id`) ON UPDATE no action ON DELETE restrict
);--> statement-breakpoint

INSERT INTO `service_provider_weekly_hours_new`
	(`id`, `service_provider_id`, `location_id`, `weekday`, `start_time`, `end_time`, `created_at`, `updated_at`)
SELECT
	`id`, `service_provider_id`, `location_id`, `weekday`, `start_time`, `end_time`, `created_at`, `updated_at`
FROM `service_provider_weekly_hours`;--> statement-breakpoint

DROP TABLE `service_provider_weekly_hours`;--> statement-breakpoint
ALTER TABLE `service_provider_weekly_hours_new` RENAME TO `service_provider_weekly_hours`;--> statement-breakpoint
CREATE INDEX `service_provider_weekly_hours_provider_day_location_idx`
	ON `service_provider_weekly_hours` (`service_provider_id`, `weekday`, `location_id`);--> statement-breakpoint

CREATE TABLE `service_provider_date_wise_schedule_new` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`location_id` text,
	`date` text NOT NULL,
	`start_time` text,
	`end_time` text,
	`disabled` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT `service_provider_date_schedule_valid_window` CHECK (
		(`disabled` = true AND `location_id` IS NULL AND `start_time` IS NULL AND `end_time` IS NULL)
		OR (`disabled` = false
			AND `location_id` IS NOT NULL
			AND `start_time` IS NOT NULL
			AND `end_time` IS NOT NULL
			AND (CAST(substr(`start_time`, 1, instr(`start_time`, ':') - 1) AS integer) * 60
				+ CAST(substr(`start_time`, instr(`start_time`, ':') + 1) AS integer))
				<
				(CAST(substr(`end_time`, 1, instr(`end_time`, ':') - 1) AS integer) * 60
				+ CAST(substr(`end_time`, instr(`end_time`, ':') + 1) AS integer))
		)
	),
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`location_id`) REFERENCES `service_provider_practice_location`(`id`) ON UPDATE no action ON DELETE restrict
);--> statement-breakpoint

INSERT INTO `service_provider_date_wise_schedule_new`
	(`id`, `service_provider_id`, `location_id`, `date`, `start_time`, `end_time`, `disabled`, `created_at`, `updated_at`)
SELECT
	`id`, `service_provider_id`, `location_id`, `date`, `start_time`, `end_time`, `disabled`, `created_at`, `updated_at`
FROM `service_provider_date_wise_schedule`;--> statement-breakpoint

DROP TABLE `service_provider_date_wise_schedule`;--> statement-breakpoint
ALTER TABLE `service_provider_date_wise_schedule_new` RENAME TO `service_provider_date_wise_schedule`;--> statement-breakpoint
CREATE INDEX `service_provider_date_schedule_provider_date_location_idx`
	ON `service_provider_date_wise_schedule` (`service_provider_id`, `date`, `location_id`);
