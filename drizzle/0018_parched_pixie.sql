CREATE TABLE "document_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"active_duration_seconds" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "document_events" DROP CONSTRAINT "document_events_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "document_events" ALTER COLUMN "type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."document_event_type";--> statement-breakpoint
CREATE TYPE "public"."document_event_type" AS ENUM('view', 'project_click', 'download', 'external_link_click', 'session_start', 'session_end', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_100');--> statement-breakpoint
ALTER TABLE "document_events" ALTER COLUMN "type" SET DATA TYPE "public"."document_event_type" USING "type"::"public"."document_event_type";--> statement-breakpoint
DROP INDEX "document_events_type_idx";--> statement-breakpoint
ALTER TABLE "agreements" ALTER COLUMN "is_active" SET DEFAULT false;--> statement-breakpoint
ALTER TABLE "document_events" ADD COLUMN "session_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "document_events" ADD COLUMN "occurred_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "document_sessions" ADD CONSTRAINT "document_sessions_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "document_sessions_document_idx" ON "document_sessions" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "document_sessions_last_seen_idx" ON "document_sessions" USING btree ("last_seen_at");--> statement-breakpoint
CREATE INDEX "document_events_session_idx" ON "document_events" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "document_events_occurred_idx" ON "document_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE UNIQUE INDEX "document_events_unique_progress_idx" ON "document_events" USING btree ("document_id","session_id","type");--> statement-breakpoint
ALTER TABLE "document_events" DROP COLUMN "user_id";--> statement-breakpoint
ALTER TABLE "document_events" DROP COLUMN "created_at";