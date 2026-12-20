ALTER TABLE "ai_generations" ADD COLUMN "metadata" jsonb DEFAULT '{}'::jsonb;--> statement-breakpoint
ALTER TABLE "ai_generations" DROP COLUMN "applied";