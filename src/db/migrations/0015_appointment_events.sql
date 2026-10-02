CREATE TABLE `service_provider_appointment_event` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`appointment_id` text NOT NULL,
	`type` text NOT NULL,
	`patient_name` text NOT NULL,
	`from_status` text,
	`to_status` text,
	`from_start_at` integer,
	`to_start_at` integer,
	`reason` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`appointment_id`) REFERENCES `service_provider_appointment`(`id`) ON UPDATE no action ON DELETE cascade
);
