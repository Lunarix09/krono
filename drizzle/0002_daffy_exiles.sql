ALTER TABLE "projects_assets" DROP CONSTRAINT "projects_assets_user_id_projects_id_fk";
--> statement-breakpoint
DROP INDEX "assets_user_idx";--> statement-breakpoint
DROP INDEX "assets_project_idx";--> statement-breakpoint
CREATE INDEX "users_assets_user_idx" ON "projects_assets" USING btree ("user_id");