ALTER TABLE "document_events" ADD COLUMN "token_hashed" varchar NOT NULL;--> statement-breakpoint
CREATE INDEX "document_events_token_idx" ON "document_events" USING btree ("token_hashed");