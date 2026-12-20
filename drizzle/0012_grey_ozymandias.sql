CREATE TYPE "public"."agreement_status" AS ENUM('accepted', 'rejected', 'revoked');--> statement-breakpoint
CREATE TYPE "public"."agreement_type" AS ENUM('terms_of_service', 'privacy_policy', 'ai_data_processing', 'cookie_policy', 'marketplace_terms', 'other');--> statement-breakpoint
CREATE TABLE "agreements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "agreement_type" NOT NULL,
	"version" text NOT NULL,
	"title" text NOT NULL,
	"document_url" text,
	"content_hash" text,
	"effective_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"space_id" uuid NOT NULL,
	"company" text,
	"position" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"apply_doc_id" uuid,
	"tailored_resume_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "apply_docs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"space_id" uuid NOT NULL,
	"file_url" text NOT NULL,
	"extracted_text" text,
	"structured_job_context" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_agreements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"agreement_id" uuid NOT NULL,
	"agreement_version" text NOT NULL,
	"status" "agreement_status" NOT NULL,
	"accepted_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"ip_address" "inet",
	"user_agent" text,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ai_conversations" RENAME COLUMN "title" TO "content";--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_space_id_spaces_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_apply_doc_id_apply_docs_id_fk" FOREIGN KEY ("apply_doc_id") REFERENCES "public"."apply_docs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_tailored_resume_id_documents_id_fk" FOREIGN KEY ("tailored_resume_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apply_docs" ADD CONSTRAINT "apply_docs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apply_docs" ADD CONSTRAINT "apply_docs_space_id_spaces_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_agreements" ADD CONSTRAINT "user_agreements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_agreements" ADD CONSTRAINT "user_agreements_agreement_id_agreements_id_fk" FOREIGN KEY ("agreement_id") REFERENCES "public"."agreements"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "agreements_type_version_unique" ON "agreements" USING btree ("type","version");--> statement-breakpoint
CREATE INDEX "agreements_active_idx" ON "agreements" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "agreements_type_idx" ON "agreements" USING btree ("type");--> statement-breakpoint
CREATE INDEX "agreements_effective_at_idx" ON "agreements" USING btree ("effective_at");--> statement-breakpoint
CREATE INDEX "user_agreements_user_idx" ON "user_agreements" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_agreements_agreement_idx" ON "user_agreements" USING btree ("agreement_id");--> statement-breakpoint
CREATE INDEX "user_agreements_user_agreement_idx" ON "user_agreements" USING btree ("user_id","agreement_id");--> statement-breakpoint
CREATE INDEX "user_agreements_version_idx" ON "user_agreements" USING btree ("agreement_version");--> statement-breakpoint
CREATE INDEX "user_agreements_status_idx" ON "user_agreements" USING btree ("status");