-- Razorpay Route v1 foundation. Secrets are held in server environment configuration, never in these tables.
CREATE TABLE `service_provider_razorpay_connection` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`account_id` text NOT NULL,
	`environment` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`connected_at` integer,
	`disconnected_at` integer,
	`last_verified_at` integer,
	`last_error` text,
	`metadata` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_razorpay_connection_provider_environment_unique`
ON `service_provider_razorpay_connection` (`service_provider_id`, `environment`);
--> statement-breakpoint
CREATE TABLE `service_provider_payment_transfer` (
	`id` text PRIMARY KEY NOT NULL,
	`service_provider_id` text NOT NULL,
	`payment_id` text NOT NULL,
	`appointment_id` text NOT NULL,
	`provider_reference` text,
	`amount` real NOT NULL,
	`currency` text DEFAULT 'INR' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`retry_count` integer DEFAULT 0 NOT NULL,
	`last_attempt_at` integer,
	`failure_reason` text,
	`reversed_at` integer,
	`metadata` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON DELETE cascade,
	FOREIGN KEY (`payment_id`) REFERENCES `service_provider_payment`(`id`) ON DELETE cascade,
	FOREIGN KEY (`appointment_id`) REFERENCES `service_provider_appointment`(`id`) ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `service_provider_payment_transfer_provider_reference_unique`
ON `service_provider_payment_transfer` (`provider_reference`);
--> statement-breakpoint
ALTER TABLE `service_provider_payment_ledger` ADD COLUMN `payment_transfer_id` text REFERENCES `service_provider_payment_transfer`(`id`) ON DELETE SET NULL;
--> statement-breakpoint
CREATE TABLE `razorpay_webhook_event` (
	`id` text PRIMARY KEY NOT NULL,
	`event_id` text NOT NULL UNIQUE,
	`event_type` text,
	`payload_hash` text NOT NULL,
	`signature_verified` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`processed_at` integer,
	`error` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
-- Route v1 keeps legacy fee/payout entries and adds immutable gateway facts.
-- Drizzle's SQLite enum is a TypeScript constraint; the stored column remains text.
