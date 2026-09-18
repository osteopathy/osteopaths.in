CREATE TABLE `service_community_membership` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`user_id` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `service_community_membership_identity_idx` ON `service_community_membership` (`service_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `service_community_membership_service_idx` ON `service_community_membership` (`service_id`,`status`);--> statement-breakpoint
CREATE INDEX `service_community_membership_user_idx` ON `service_community_membership` (`user_id`);--> statement-breakpoint
CREATE TABLE `service_community_message` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`sender_id` text NOT NULL,
	`body` text NOT NULL,
	`client_message_id` text,
	`removed_at` integer,
	`removed_by` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`sender_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `service_community_message_service_idx` ON `service_community_message` (`service_id`,`created_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `service_community_message_client_id_idx` ON `service_community_message` (`service_id`,`sender_id`,`client_message_id`);--> statement-breakpoint
ALTER TABLE `service_audit_log` ADD `target_user_id` text;--> statement-breakpoint
ALTER TABLE `service_audit_log` ADD `target_message_id` text;