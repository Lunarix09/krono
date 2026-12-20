ALTER TABLE "resume_structures" RENAME TO "document_structures";--> statement-breakpoint
ALTER TABLE "document_structures" DROP CONSTRAINT "resume_structures_value_unique";--> statement-breakpoint
ALTER TABLE "documents" DROP CONSTRAINT "documents_structure_id_resume_structures_id_fk";
--> statement-breakpoint
ALTER TABLE "educations" ADD COLUMN "is_current" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_structure_id_document_structures_id_fk" FOREIGN KEY ("structure_id") REFERENCES "public"."document_structures"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_structures" ADD CONSTRAINT "document_structures_value_unique" UNIQUE("value");