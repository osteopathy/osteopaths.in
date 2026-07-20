CREATE TABLE `service_event_organizer` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`service_provider_id` text NOT NULL,
	`role` text DEFAULT 'co-organizer' NOT NULL,
	`event_bio` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_publicly_listed` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`event_id`) REFERENCES `service_event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_event_registration` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL,
	`user_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`registered_at` integer NOT NULL,
	`registrant_name` text NOT NULL,
	`registrant_email` text NOT NULL,
	`registrant_phone` text,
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
	FOREIGN KEY (`event_id`) REFERENCES `service_event`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_event` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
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
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `service_event_session` (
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
	FOREIGN KEY (`event_id`) REFERENCES `service_event`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `article` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`author_id` text NOT NULL,
	`series_id` text,
	`series_order` integer,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`excerpt` text NOT NULL,
	`content` text NOT NULL,
	`content_type` text DEFAULT 'markdown' NOT NULL,
	`cover_image` text,
	`cover_image_alt` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`published_at` integer,
	`reading_time_minutes` integer,
	`view_count` integer DEFAULT 0 NOT NULL,
	`like_count` integer DEFAULT 0 NOT NULL,
	`comment_count` integer DEFAULT 0 NOT NULL,
	`meta_description` text,
	`keywords` text,
	`comments_enabled` integer DEFAULT true NOT NULL,
	`is_featured` integer DEFAULT false NOT NULL,
	`allow_co_authors` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`series_id`) REFERENCES `article_series`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `article_slug_unique` ON `article` (`slug`);--> statement-breakpoint
CREATE TABLE `article_series` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`creator_id` text NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`cover_image` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`article_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`creator_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `article_series_slug_unique` ON `article_series` (`slug`);--> statement-breakpoint
CREATE TABLE `article_like` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `article_comment` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`user_id` text NOT NULL,
	`parent_id` text,
	`content` text NOT NULL,
	`is_edited` integer DEFAULT false NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`reply_count` integer DEFAULT 0 NOT NULL,
	`like_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`parent_id`) REFERENCES `article_comment`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `article_tag` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`tag_id` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag_id`) REFERENCES `tag`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `tag` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`color` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tag_slug_unique` ON `tag` (`slug`);--> statement-breakpoint
CREATE TABLE `article_co_author` (
	`id` text PRIMARY KEY NOT NULL,
	`article_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`role` text,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`article_id`) REFERENCES `article`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`provider_id`) REFERENCES `service_provider`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `user_application` ADD `whatsapp_number` text;