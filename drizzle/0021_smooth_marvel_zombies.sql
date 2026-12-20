DROP INDEX "document_events_token_idx";--> statement-breakpoint
ALTER TABLE "document_sessions" ADD COLUMN "token_hashed" varchar NOT NULL;--> statement-breakpoint
CREATE INDEX "document_events_token_idx" ON "document_sessions" USING btree ("token_hashed");--> statement-breakpoint
ALTER TABLE "document_events" DROP COLUMN "token_hashed";