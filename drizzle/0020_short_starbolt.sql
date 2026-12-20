CREATE TABLE "document_analytics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"space_id" uuid NOT NULL,
	"visitors" integer DEFAULT 0 NOT NULL,
	"unique_visitors" integer DEFAULT 0 NOT NULL,
	"total_downloads" integer DEFAULT 0 NOT NULL,
	"total_view_duration" real DEFAULT 0 NOT NULL,
	"average_view_duration" real DEFAULT 0 NOT NULL,
	"scroll_25" integer DEFAULT 0 NOT NULL,
	"scroll_50" integer DEFAULT 0 NOT NULL,
	"scroll_75" integer DEFAULT 0 NOT NULL,
	"scroll_100" integer DEFAULT 0 NOT NULL,
	"last_viewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "document_analytics" ADD CONSTRAINT "document_analytics_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_analytics" ADD CONSTRAINT "document_analytics_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_analytics" ADD CONSTRAINT "document_analytics_space_id_spaces_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "document_analytics_document_idx" ON "document_analytics" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "document_analytics_user_idx" ON "document_analytics" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "document_analytics_space_idx" ON "document_analytics" USING btree ("space_id");--> statement-breakpoint
CREATE UNIQUE INDEX "document_analytics_document_unique_idx" ON "document_analytics" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "document_events_document_occurred_idx" ON "document_events" USING btree ("document_id","occurred_at");