ALTER TABLE "projects" ALTER COLUMN "start_date" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "end_date" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN "title" text;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN "level" text;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN "occupation" text;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN "domains" jsonb DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "profils" DROP COLUMN "availability";