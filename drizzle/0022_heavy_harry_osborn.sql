DROP INDEX "document_events_token_idx";--> statement-breakpoint
ALTER TABLE "document_sessions" ALTER COLUMN "token_hashed" SET DATA TYPE varchar(128);--> statement-breakpoint
ALTER TABLE "document_events" ADD COLUMN "token_hashed" varchar(128) NOT NULL;--> statement-breakpoint
CREATE INDEX "document_events_token_idx" ON "document_events" USING btree ("token_hashed");--> statement-breakpoint
CREATE INDEX "document_sessions_token_idx" ON "document_sessions" USING btree ("token_hashed");