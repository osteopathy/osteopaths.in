CREATE TABLE `service_provider_weekly_hours` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`weekday` text NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_provider_offering` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`duration_minutes` integer NOT NULL,
	`price` real NOT NULL,
	`currency` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_provider_credential` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`issuer_name` text NOT NULL,
	`issuer_url` text,
	`valid_from` integer,
	`valid_until` integer,
	`evidence_url` text NOT NULL,
	`is_public` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_provider_testimonial` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`kind` text NOT NULL,
	`patient_name` text NOT NULL,
	`patient_photo` text,
	`message` text,
	`video_url` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_provider_social_link` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`platform` text NOT NULL,
	`url` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_service_provider_date_wise_schedule` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`date` text NOT NULL,
	`start_time` text,
	`end_time` text,
	`disabled` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_service_provider_date_wise_schedule`("id", "service_provider_id", "date", "start_time", "end_time", "disabled", "created_at", "updated_at") SELECT "id", "service_provider_id", "date", "start_time", "end_time", "disabled", "created_at", "updated_at" FROM `service_provider_date_wise_schedule`;--> statement-breakpoint
DROP TABLE `service_provider_date_wise_schedule`;--> statement-breakpoint
ALTER TABLE `__new_service_provider_date_wise_schedule` RENAME TO `service_provider_date_wise_schedule`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_service_provider_appointment` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`service_provider_id` text NOT NULL,
	`offering_id` text,
	`patient_name` text NOT NULL,
	`patient_email` text NOT NULL,
	`patient_phone` text NOT NULL,
	`notes` text,
	`start_at` integer NOT NULL,
	`end_at` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`request_id` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`offering_id`) REFERENCES `service_provider_offering`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`request_id`) REFERENCES `service_provider_appointment_request`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_service_provider_appointment`("id", "user_id", "service_provider_id", "offering_id", "patient_name", "patient_email", "patient_phone", "notes", "start_at", "end_at", "status", "request_id", "created_at", "updated_at") SELECT "id", "user_id", "service_provider_id", "offering_id", "patient_name", "patient_email", "patient_phone", "notes", "start_at", "end_at", "status", "request_id", "created_at", "updated_at" FROM `service_provider_appointment`;--> statement-breakpoint
DROP TABLE `service_provider_appointment`;--> statement-breakpoint
ALTER TABLE `__new_service_provider_appointment` RENAME TO `service_provider_appointment`;--> statement-breakpoint
CREATE TABLE `__new_service_provider` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`service_id` text NOT NULL,
	`username` text NOT NULL,
	`is_public` integer,
	`description` text,
	`clinic_name` text,
	`clinic_street` text NOT NULL,
	`clinic_city` text NOT NULL,
	`clinic_state` text NOT NULL,
	`clinic_postal_code` text,
	`clinic_country` text DEFAULT 'India' NOT NULL,
	`support_phone` text NOT NULL,
	`support_email` text NOT NULL,
	`years_of_experience` integer NOT NULL,
	`patients_treated` integer NOT NULL,
	`booking_link` text,
	`google_map_link` text,
	`timezone` text DEFAULT 'Asia/Kolkata' NOT NULL,
	`buffer_before_minutes` integer DEFAULT 0 NOT NULL,
	`buffer_after_minutes` integer DEFAULT 0 NOT NULL,
	`opens_at` text DEFAULT '09:00' NOT NULL,
	`closes_at` text DEFAULT '17:00' NOT NULL,
	`working_days` text DEFAULT '["Mon","Tue","Wed","Thu","Fri"]' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_service_provider`("id", "user_id", "service_id", "username", "is_public", "description", "clinic_name", "clinic_street", "clinic_city", "clinic_state", "clinic_postal_code", "clinic_country", "support_phone", "support_email", "years_of_experience", "patients_treated", "booking_link", "google_map_link", "timezone", "buffer_before_minutes", "buffer_after_minutes", "opens_at", "closes_at", "working_days", "status", "created_at", "updated_at") SELECT "id", "user_id", "service_id", "username", "is_public", "description", "clinic_name", "clinic_street", "clinic_city", "clinic_state", "clinic_postal_code", "clinic_country", "support_phone", "support_email", "years_of_experience", "patients_treated", "booking_link", "google_map_link", "timezone", "buffer_before_minutes", "buffer_after_minutes", "opens_at", "closes_at", "working_days", "status", "created_at", "updated_at" FROM `service_provider`;--> statement-breakpoint
DROP TABLE `service_provider`;--> statement-breakpoint
ALTER TABLE `__new_service_provider` RENAME TO `service_provider`;--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_username_unique` ON `service_provider` (`username`);