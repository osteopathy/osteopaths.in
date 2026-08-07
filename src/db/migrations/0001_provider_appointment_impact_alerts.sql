CREATE TABLE `service_provider_appointment_impact_alert` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`source` text NOT NULL,
	`message` text NOT NULL,
	`appointment_ids` text NOT NULL,
	`has_conflicts` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `service_provider_appointment_impact_alert_provider_created_idx`
	ON `service_provider_appointment_impact_alert` (`service_provider_id`, `created_at`);
