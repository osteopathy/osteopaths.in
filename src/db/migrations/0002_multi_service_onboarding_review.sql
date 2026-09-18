ALTER TABLE `user_application` ADD `provider_profile_draft` text;--> statement-breakpoint
ALTER TABLE `service` ADD `application_review_mode` text DEFAULT 'manual' NOT NULL;--> statement-breakpoint
-- Every Service row that already exists at the time this migration runs was
-- onboarding providers under the old, pre-ticket-02 code path, which
-- unconditionally auto-approved every application. Only newly created
-- Services (inserted after this migration applies) should default to the new
-- "manual" review queue — so backfill every pre-existing row to
-- "auto_approve" here to avoid silently changing already-live Services'
-- onboarding behavior to "stuck in manual review forever".
UPDATE `service` SET `application_review_mode` = 'auto_approve';