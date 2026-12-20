ALTER TABLE "templates" RENAME COLUMN "published" TO "is_active";--> statement-breakpoint
ALTER TABLE "themes" ADD COLUMN "is_active" boolean DEFAULT false NOT NULL;