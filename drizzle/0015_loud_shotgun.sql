DROP INDEX "profiles_one_main_per_space_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_one_main_per_space_idx" ON "profils" USING btree ("space_id") WHERE "profils"."is_main" = true;