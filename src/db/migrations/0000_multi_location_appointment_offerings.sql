ALTER TABLE `service_provider` ADD `appointment_location_mode` text DEFAULT 'single' NOT NULL;--> statement-breakpoint

CREATE TABLE `service_provider_practice_location` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`name` text NOT NULL,
	`street` text NOT NULL,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`postal_code` text,
	`country` text DEFAULT 'India' NOT NULL,
	`support_phone` text,
	`google_map_link` text,
	`is_primary` integer DEFAULT false NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);--> statement-breakpoint

INSERT INTO `service_provider_practice_location` (
	`id`, `service_provider_id`, `name`, `street`, `city`, `state`, `postal_code`,
	`country`, `support_phone`, `google_map_link`, `is_primary`, `is_active`
)
SELECT
	upper(hex(randomblob(5))),
	`id`,
	coalesce(nullif(trim(`place_name`), ''), 'Primary location'),
	`street`,
	`city`,
	`state`,
	`postal_code`,
	`country`,
	`support_phone`,
	`google_map_link`,
	true,
	true
FROM `service_provider`;--> statement-breakpoint

CREATE INDEX `service_provider_practice_location_provider_idx`
	ON `service_provider_practice_location` (`service_provider_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_practice_location_one_primary_unique`
	ON `service_provider_practice_location` (`service_provider_id`) WHERE `is_primary` = true;--> statement-breakpoint

CREATE TABLE `service_provider_location_offering` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`offering_id` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`location_id`) REFERENCES `service_provider_practice_location`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`offering_id`) REFERENCES `service_provider_offering`(`id`) ON UPDATE no action ON DELETE cascade
);--> statement-breakpoint

INSERT INTO `service_provider_location_offering` (`id`, `location_id`, `offering_id`)
SELECT
	upper(hex(randomblob(5))),
	`location`.`id`,
	`offering`.`id`
FROM `service_provider_offering` AS `offering`
INNER JOIN `service_provider_practice_location` AS `location`
	ON `location`.`service_provider_id` = `offering`.`service_provider_id`
	AND `location`.`is_primary` = true;--> statement-breakpoint

CREATE UNIQUE INDEX `service_provider_location_offering_location_offering_unique`
	ON `service_provider_location_offering` (`location_id`, `offering_id`);--> statement-breakpoint
CREATE INDEX `service_provider_location_offering_offering_idx`
	ON `service_provider_location_offering` (`offering_id`);--> statement-breakpoint

ALTER TABLE `service_provider_weekly_hours` ADD `location_id` text REFERENCES `service_provider_practice_location`(`id`) ON UPDATE no action ON DELETE set null;--> statement-breakpoint
UPDATE `service_provider_weekly_hours`
SET `location_id` = (
	SELECT `id`
	FROM `service_provider_practice_location`
	WHERE `service_provider_id` = `service_provider_weekly_hours`.`service_provider_id`
		AND `is_primary` = true
);--> statement-breakpoint

ALTER TABLE `service_provider_date_wise_schedule` ADD `location_id` text REFERENCES `service_provider_practice_location`(`id`) ON UPDATE no action ON DELETE set null;--> statement-breakpoint
UPDATE `service_provider_date_wise_schedule`
SET `location_id` = (
	SELECT `id`
	FROM `service_provider_practice_location`
	WHERE `service_provider_id` = `service_provider_date_wise_schedule`.`service_provider_id`
		AND `is_primary` = true
);--> statement-breakpoint

ALTER TABLE `service_provider_appointment` ADD `location_id` text REFERENCES `service_provider_practice_location`(`id`) ON UPDATE no action ON DELETE set null;--> statement-breakpoint
ALTER TABLE `service_provider_appointment` ADD `location_snapshot` text;--> statement-breakpoint
ALTER TABLE `service_provider_appointment` ADD `offering_snapshot` text;--> statement-breakpoint

UPDATE `service_provider_appointment`
SET `location_id` = (
	SELECT `id`
	FROM `service_provider_practice_location`
	WHERE `service_provider_id` = `service_provider_appointment`.`service_provider_id`
		AND `is_primary` = true
);--> statement-breakpoint

UPDATE `service_provider_appointment` AS `appointment`
SET
	`location_snapshot` = (
		SELECT json_object(
			'id', `location`.`id`,
			'name', `location`.`name`,
			'street', `location`.`street`,
			'city', `location`.`city`,
			'state', `location`.`state`,
			'postalCode', `location`.`postal_code`,
			'country', `location`.`country`,
			'supportPhone', `location`.`support_phone`,
			'googleMapLink', `location`.`google_map_link`
		)
		FROM `service_provider_practice_location` AS `location`
		WHERE `location`.`id` = `appointment`.`location_id`
	),
	`offering_snapshot` = (
		SELECT CASE
			WHEN `offering`.`id` IS NULL THEN NULL
			ELSE json_object(
				'id', `offering`.`id`,
				'name', `offering`.`name`,
				'description', `offering`.`description`,
				'durationMinutes', `offering`.`duration_minutes`,
				'price', `offering`.`price`,
				'currency', `offering`.`currency`
			)
		END
		FROM `service_provider_offering` AS `offering`
		WHERE `offering`.`id` = `appointment`.`offering_id`
	)
WHERE `appointment`.`status` IN ('completed', 'cancelled', 'rejected', 'withdrawn', 'no-show');--> statement-breakpoint

CREATE INDEX `service_provider_appointment_location_idx`
	ON `service_provider_appointment` (`location_id`);
