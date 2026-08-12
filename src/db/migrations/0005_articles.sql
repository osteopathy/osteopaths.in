CREATE TABLE IF NOT EXISTS "article_series" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"cover_image" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"article_count" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tag" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"description" text,
	"color" text,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article" (
	"id" text PRIMARY KEY NOT NULL,
	"series_id" text REFERENCES "article_series"("id") ON DELETE SET NULL,
	"series_order" integer,
	"slug" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"content" text NOT NULL,
	"content_type" text DEFAULT 'markdown' NOT NULL,
	"cover_image" text,
	"cover_image_alt" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"published_at" integer,
	"reading_time_minutes" integer,
	"view_count" integer DEFAULT 0 NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"comment_count" integer DEFAULT 0 NOT NULL,
	"meta_description" text,
	"keywords" text,
	"comments_enabled" integer DEFAULT 1 NOT NULL,
	"is_featured" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article_provider" (
	"id" text PRIMARY KEY NOT NULL,
	"article_id" text NOT NULL REFERENCES "article"("id") ON DELETE CASCADE,
	"provider_id" text NOT NULL REFERENCES "service_provider"("id") ON DELETE CASCADE,
	"role" text DEFAULT 'Author' NOT NULL,
	"is_primary" integer DEFAULT 0 NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article_service" (
	"id" text PRIMARY KEY NOT NULL,
	"article_id" text NOT NULL REFERENCES "article"("id") ON DELETE CASCADE,
	"service_id" text NOT NULL REFERENCES "service"("id") ON DELETE CASCADE,
	"is_primary" integer DEFAULT 0 NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article_organization" (
	"id" text PRIMARY KEY NOT NULL,
	"article_id" text NOT NULL REFERENCES "article"("id") ON DELETE CASCADE,
	"organization_id" text NOT NULL REFERENCES "organization"("id") ON DELETE CASCADE,
	"role" text DEFAULT 'Publisher' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article_tag" (
	"id" text PRIMARY KEY NOT NULL,
	"article_id" text NOT NULL REFERENCES "article"("id") ON DELETE CASCADE,
	"tag_id" text NOT NULL REFERENCES "tag"("id") ON DELETE CASCADE,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article_like" (
	"id" text PRIMARY KEY NOT NULL,
	"article_id" text NOT NULL REFERENCES "article"("id") ON DELETE CASCADE,
	"user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "article_comment" (
	"id" text PRIMARY KEY NOT NULL,
	"article_id" text NOT NULL REFERENCES "article"("id") ON DELETE CASCADE,
	"user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
	"parent_id" text REFERENCES "article_comment"("id") ON DELETE CASCADE,
	"content" text NOT NULL,
	"is_edited" integer DEFAULT 0 NOT NULL,
	"is_deleted" integer DEFAULT 0 NOT NULL,
	"reply_count" integer DEFAULT 0 NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	"updated_at" integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
