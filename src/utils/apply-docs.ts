"use server";

import { db } from "@/db";
import { applyDocs, spaces } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { StructuredJobContext } from "./ai/job-context/schema";

export interface ApplyDocData {
     space_id: string;
     file_url: string;
     extracted_text?: string;
     structured_job_context?: StructuredJobContext;
}

export async function getApplyDocsById(spaceId: string, id?:string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [space] = await db
     .select({ id: spaces.id })
     .from(spaces)
     .where(
          and(
               eq(spaces.id, spaceId), 
               eq(spaces.user_id, user.id)
          )
     )
     .limit(1);

     if (!space) {
          throw new Error("Accès refusé !");
     }

     if (id) {
          const [ad] = await db
          .select({id: applyDocs.id})
          .from(applyDocs)
          .where(
               and(
                    eq(applyDocs.id, id),
                    eq(applyDocs.userId, user.id)
               )
          );

          if (!ad.id) {
               throw new Error("Ressource introuvable!") 
          }
     }

     try {
          const result = await db
          .select()
          .from(applyDocs)
          .where(
               !id
               ? and(
                    eq(applyDocs.spaceId, spaceId), 
                    eq(applyDocs.userId, user.id)
               )
               : and(
                    eq(applyDocs.id, id),
                    eq(applyDocs.spaceId, spaceId), 
                    eq(applyDocs.userId, user.id)
               )
          )
          .orderBy(desc(applyDocs.createdAt));

          return { data: result };
     } catch (error) {
          console.error("Error fetching apply docs:", error);

          throw new Error("Failed to fetch apply docs");
     }
}

export async function createApplyDoc(data: ApplyDocData) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [space] = await db
     .select({ id: spaces.id })
     .from(spaces)
     .where(
          and(
               eq(spaces.id, data.space_id), 
               eq(spaces.user_id, user.id)
          )
     )
     .limit(1);

     if (!space) {
          throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
     }

     try {
          const [result] = await db
               .insert(applyDocs)
               .values({
                    userId: user.id,
                    spaceId: data.space_id,
                    fileUrl: data.file_url,
                    extractedText: data.extracted_text,
                    structuredJobContext: data.structured_job_context,
               })
               .returning();

          return { data: result.id };
     } catch (error) {
          console.error("Error creating apply doc:", error);

          throw new Error("Failed to create apply doc");
     }
}

export async function updateApplyDocById(id:string, data: ApplyDocData) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [space] = await db
     .select({ id: spaces.id })
     .from(spaces)
     .where(
          and(
               eq(spaces.id, data.space_id), 
               eq(spaces.user_id, user.id)
          )
     )
     .limit(1);

     if (!space) {
          throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
     }

     const [appDoc] = await db
     .select({ id: applyDocs.id })
     .from(applyDocs)
     .where(
          and(
               eq(applyDocs.id, id), 
               eq(applyDocs.userId, user.id),
               eq(applyDocs.spaceId, space.id)
          )
     )
     .limit(1);

     if (!appDoc) {
          throw new Error("Document de candidature introuvable!");
     }

     try {
          const [result] = await db
          .update(applyDocs)
          .set({
               fileUrl: data.file_url,
               extractedText: data.extracted_text,
               structuredJobContext: data.structured_job_context,
          })
          .where(
               and(
                    eq(applyDocs.id, appDoc.id),
                    eq(applyDocs.spaceId, space.id),
                    eq(applyDocs.userId, user.id)
               )
          )
          .returning();

          return { data: result.id };
     } catch (error) {
          console.error("Error updating apply doc:", error);

          throw new Error("Failed to update apply doc");
     }
}
