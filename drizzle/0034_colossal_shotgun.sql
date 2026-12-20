CREATE TYPE "public"."engagement_type" AS ENUM('leadership', 'volunteering', 'association', 'club', 'other');--> statement-breakpoint
CREATE TABLE "engagements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"organization" varchar(255),
	"role" varchar(150),
	"start_date" timestamp with time zone,
	"end_date" timestamp with time zone,
	"is_ongoing" boolean DEFAULT false NOT NULL,
	"description" text,
	"url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "leadership" CASCADE;--> statement-breakpoint
ALTER TABLE "publications" ADD COLUMN "type" "engagement_type" DEFAULT 'other' NOT NULL;--> statement-breakpoint
ALTER TABLE "publications" ADD COLUMN "is_extracurricular" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "engagements" ADD CONSTRAINT "engagements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "engagements_user_id_idx" ON "engagements" USING btree ("user_id");