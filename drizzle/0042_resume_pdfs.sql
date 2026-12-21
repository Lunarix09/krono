CREATE TABLE "resume_pdf_views" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pdf_id" uuid NOT NULL,
	"ip_address" "inet",
	"user_agent" text,
	"referer" text,
	"viewed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "resume_pdfs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text DEFAULT 'application/pdf' NOT NULL,
	"page_count" integer DEFAULT 1 NOT NULL,
	"size_bytes" integer DEFAULT 0 NOT NULL,
	"views_count" integer DEFAULT 0 NOT NULL,
	"content" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "resume_pdfs_document_id_unique" UNIQUE("document_id"),
	CONSTRAINT "resume_pdfs_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "resume_pdf_views" ADD CONSTRAINT "resume_pdf_views_pdf_id_resume_pdfs_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "public"."resume_pdfs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resume_pdfs" ADD CONSTRAINT "resume_pdfs_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resume_pdfs" ADD CONSTRAINT "resume_pdfs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "resume_pdf_views_pdf_idx" ON "resume_pdf_views" USING btree ("pdf_id");--> statement-breakpoint
CREATE INDEX "resume_pdf_views_viewed_idx" ON "resume_pdf_views" USING btree ("viewed_at");--> statement-breakpoint
CREATE INDEX "resume_pdfs_user_idx" ON "resume_pdfs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "resume_pdfs_token_idx" ON "resume_pdfs" USING btree ("token");