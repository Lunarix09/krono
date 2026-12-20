DROP INDEX "users_assets_user_idx";--> statement-breakpoint
ALTER TABLE "projects_assets" ADD CONSTRAINT "projects_assets_user_id_projects_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assets_user_idx" ON "projects_assets" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "assets_project_idx" ON "projects_assets" USING btree ("user_id");