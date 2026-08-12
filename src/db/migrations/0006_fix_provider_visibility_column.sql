ALTER TABLE "service_provider" ADD COLUMN "visibility_type" text NOT NULL DEFAULT 'public';
--> statement-breakpoint
UPDATE "service_provider"
SET "visibility_type" = CASE
	WHEN "profile_visibility" IN ('public', 'unlisted', 'private') THEN "profile_visibility"
	WHEN "is_public" = 0 THEN 'private'
	ELSE 'public'
END;
