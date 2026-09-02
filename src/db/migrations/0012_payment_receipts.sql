-- Non-tax payment receipts are immutable snapshots issued after verified capture.
CREATE TABLE `service_provider_payment_receipt` (
	`id` text PRIMARY KEY NOT NULL,
	`payment_id` text NOT NULL UNIQUE,
	`service_provider_id` text NOT NULL,
	`receipt_number` text NOT NULL UNIQUE,
	`provider_name` text NOT NULL,
	`client_name` text NOT NULL,
	`client_email` text,
	`offering_name` text,
	`appointment_start_at` integer NOT NULL,
	`amount` real NOT NULL,
	`currency` text DEFAULT 'INR' NOT NULL,
	`gateway_payment_id` text NOT NULL,
	`issued_at` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`payment_id`) REFERENCES `service_provider_payment`(`id`) ON DELETE cascade,
	FOREIGN KEY (`service_provider_id`) REFERENCES `service_provider`(`id`) ON DELETE cascade
);
