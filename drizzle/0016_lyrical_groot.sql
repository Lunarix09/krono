CREATE TYPE "public"."application_status" AS ENUM('draft', 'applied', 'interview', 'offer', 'rejected', 'withdrawn');--> statement-breakpoint
ALTER TABLE "applications" ALTER COLUMN "status" SET DEFAULT 'draft'::"public"."application_status";--> statement-breakpoint
ALTER TABLE "applications" ALTER COLUMN "status" SET DATA TYPE "public"."application_status" USING "status"::"public"."application_status";--> statement-breakpoint
ALTER TABLE "ai_generations" ADD COLUMN "target_title" text;