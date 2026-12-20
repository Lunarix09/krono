CREATE TABLE "resume_structures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "document_type" NOT NULL,
	"value" varchar(50) NOT NULL,
	"label" varchar(100) NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "resume_structures_value_unique" UNIQUE("value")
);
--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "structure_id" uuid;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_structure_id_resume_structures_id_fk" FOREIGN KEY ("structure_id") REFERENCES "public"."resume_structures"("id") ON DELETE restrict ON UPDATE no action;