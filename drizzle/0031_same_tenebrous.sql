ALTER TABLE "sessions" ALTER COLUMN "last_active_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "languages" ADD COLUMN "name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "languages" ADD COLUMN "level" text;--> statement-breakpoint
ALTER TABLE "languages" DROP COLUMN "meta_data";