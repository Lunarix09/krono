ALTER TABLE "engagements" ADD COLUMN "type" "engagement_type" DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE "engagements" ADD COLUMN "is_extracurricular" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "publications" DROP COLUMN "type";--> statement-breakpoint
ALTER TABLE "publications" DROP COLUMN "is_extracurricular";