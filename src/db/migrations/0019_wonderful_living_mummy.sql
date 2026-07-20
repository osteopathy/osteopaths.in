CREATE TABLE `article_provider` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`role` text DEFAULT 'Author' NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `article_service` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`service_id` text NOT NULL,
	`is_primary` integer DEFAULT false NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `article_organization` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`organization_id` text NOT NULL,
	`role` text DEFAULT 'Publisher' NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`organization_id`) REFERENCES `organization`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `event` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`description` text NOT NULL,
	`full_description` text,
	`event_type` text NOT NULL,
	`format` text DEFAULT 'in-person' NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`timezone` text DEFAULT 'Asia/Kolkata' NOT NULL,
	`recurrence_rule` text,
	`has_multiple_sessions` integer DEFAULT false NOT NULL,
	`venue_name` text,
	`venue_street` text,
	`venue_city` text,
	`venue_state` text,
	`venue_postal_code` text,
	`venue_country` text DEFAULT 'India',
	`venue_map_link` text,
	`virtual_meeting_link` text,
	`virtual_platform` text,
	`max_capacity` integer,
	`current_registrations` integer DEFAULT 0 NOT NULL,
	`registration_open` integer DEFAULT true NOT NULL,
	`registration_deadline` integer,
	`requires_approval` integer DEFAULT false NOT NULL,
	`is_free` integer DEFAULT true NOT NULL,
	`price` real,
	`currency` text DEFAULT 'INR',
	`early_bird_price` real,
	`early_bird_deadline` integer,
	`image_url` text,
	`tags` text,
	`target_audience` text DEFAULT 'all',
	`prerequisites` text,
	`learning_outcomes` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`is_public` integer DEFAULT true NOT NULL,
	`cancellation_reason` text,
	`send_reminders` integer DEFAULT true NOT NULL,
	`reminder_hours_before` integer DEFAULT 24,
	`issues_certificate` integer DEFAULT false NOT NULL,
	`allow_guests` integer DEFAULT false NOT NULL,
	`max_guests_per_registration` integer DEFAULT 0,
	`custom_registration_fields` text,
	`external_registration_link` text,
	`website_url` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `event_slug_unique` ON `event` (`slug`);--> statement-breakpoint
CREATE TABLE `event_service` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`service_id` text NOT NULL,
	`is_primary_service` integer DEFAULT false NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`service_context` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `event_service_event_service_uidx` ON `event_service` (`event_id`,`service_id`);--> statement-breakpoint
CREATE TABLE `event_organizer` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`service_provider_id` text NOT NULL,
	`role` text DEFAULT 'co-organizer' NOT NULL,
	`event_bio` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_publicly_listed` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `event_registration` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`user_id` text NOT NULL,
	`service_provider_id` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`registered_at` integer NOT NULL,
	`registrant_name` text NOT NULL,
	`registrant_email` text NOT NULL,
	`registrant_phone` text,
	`profession` text,
	`associated_services` text,
	`number_of_guests` integer DEFAULT 0 NOT NULL,
	`guest_details` text,
	`amount_paid` real,
	`currency` text DEFAULT 'INR',
	`payment_status` text DEFAULT 'pending',
	`payment_transaction_id` text,
	`payment_completed_at` integer,
	`attended` integer DEFAULT false,
	`checked_in_at` integer,
	`checked_out_at` integer,
	`completed` integer DEFAULT false,
	`completed_at` integer,
	`certificate_id` text,
	`certificate_issued_at` integer,
	`custom_field_responses` text,
	`special_requirements` text,
	`organizer_notes` text,
	`cancellation_reason` text,
	`rejection_reason` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `event_session` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`session_number` integer NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`venue_name` text,
	`venue_street` text,
	`venue_city` text,
	`venue_state` text,
	`venue_postal_code` text,
	`venue_country` text,
	`virtual_meeting_link` text,
	`is_optional` integer DEFAULT false NOT NULL,
	`is_cancelled` integer DEFAULT false NOT NULL,
	`cancellation_reason` text,
	`materials` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `event`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
DROP TABLE `service_event_organizer`;--> statement-breakpoint
DROP TABLE `service_event_registration`;--> statement-breakpoint
DROP TABLE `service_event`;--> statement-breakpoint
DROP TABLE `service_event_session`;--> statement-breakpoint
DROP TABLE `article_co_author`;--> statement-breakpoint
ALTER TABLE `article` DROP COLUMN `service_id`;--> statement-breakpoint
ALTER TABLE `article` DROP COLUMN `author_id`;--> statement-breakpoint
ALTER TABLE `article` DROP COLUMN `allow_co_authors`;--> statement-breakpoint
ALTER TABLE `article_series` DROP COLUMN `service_id`;--> statement-breakpoint
ALTER TABLE `article_series` DROP COLUMN `creator_id`;--> statement-breakpoint
ALTER TABLE `tag` DROP COLUMN `service_id`;