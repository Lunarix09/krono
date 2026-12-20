"use server";

import { db } from "@/db";
import { applications, spaces, applyDocs, documents } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { success } from "zod";

export type applicationStatus = "draft" | "applied" | "interview" | "offer" | "rejected" | "withdrawn";

export interface ApplicationData {
     apply_doc_id?: string;
     company: string;
     position: string;
     status?: applicationStatus;
     tailored_resume_id?: string;
}

export async function getApplicationsById(spaceId: string, id?:string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [space] = await db
     .select({
          id: spaces.id,
     })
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
          const [app] = await db
          .select({id: applications.id})
          .from(applications)
          .where(
               and(
                    eq(applications.id, id),
                    eq(applications.userId, user.id)
               )
          );

          if (!app.id) {
               throw new Error("Ressource introuvable!") 
          }
     }

     try {
          const result = await db
          .select({
               id: applications.id,
               company: applications.company,
               position: applications.position,
               status: applications.status,
               spaceId: applications.spaceId,
               applyDocId: applications.applyDocId,
               tailoredResumeId: applications.tailoredResumeId,
               created_at: applications.createdAt,
               updated_at: applications.updatedAt,
               applyDoc : {
                    fileUrl: applyDocs.fileUrl,
                    extractedText: applyDocs.extractedText,
                    structuredJobContext: applyDocs.structuredJobContext,
                    created_at: applyDocs.createdAt,
                    updated_at: applyDocs.updatedAt
               }
          })
          .from(applications)
          .where(
               !id
               ? and(
                    eq(applications.spaceId, spaceId),
                    eq(applications.userId, user.id),
               )
               : and(
                    eq(applications.id, id),
                    eq(applications.spaceId, space.id),
                    eq(applications.userId, user.id),
               ),
          )
          .innerJoin(applyDocs,
               and(
                    eq(applyDocs.id, applications.applyDocId),
                    eq(applyDocs.spaceId, space.id)
               )
          )
          .orderBy(desc(applications.createdAt));

          return { data: result };
     } catch (error) {
          console.error("Error fetching applications:", error);

          throw new Error("Failed to fetch applications");
     }
}

export async function getApplications() {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const result = await db
          .select({
               id: applications.id,
               company: applications.company,
               position: applications.position,
               status: applications.status,
               applyDocId: applications.applyDocId, 
               tailoredResumeId: applications.tailoredResumeId,
               created_at: applications.createdAt,
               updated_at: applications.updatedAt,
               applyDoc : {
                    fileUrl: applyDocs.fileUrl,
                    extractedText: applyDocs.extractedText,
                    structuredJobContext: applyDocs.structuredJobContext,
                    created_at: applyDocs.createdAt,
                    updated_at: applyDocs.updatedAt
               }
          })
          .from(applications)
          .where(
               eq(applications.userId, user.id),               
          )
          .innerJoin(applyDocs,
               and(
                    eq(applyDocs.id, applications.applyDocId),
                    eq(applyDocs.userId, user.id)
               )
          )
          .orderBy(desc(applications.updatedAt));

          return { data: result };
     } catch (error) {
          console.error("Erreur lors de la récupération des candidatures:", error);

          throw new Error("Erreur lors de la récupération des candidatures");
     }
}

export async function createApplicationById(space_id:string, data: ApplicationData) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     // ---------------------------------------------------------
     // Space ownership
     // ---------------------------------------------------------

     const [space] = await db
     .select({ id: spaces.id })
     .from(spaces)
     .where(
          and(
               eq(spaces.id, space_id), 
               eq(spaces.user_id, user.id)
          )
     )
     .limit(1);

     if (!space) {
          throw new Error("Accès refusé !\nCet espace ne vous appartient pas.");
     }

     // ---------------------------------------------------------
     // Apply document ownership
     // ---------------------------------------------------------

     if (data.apply_doc_id) {
          const [applyDoc] = await db
               .select({ id: applyDocs.id })
               .from(applyDocs)
               .where(
                    and(
                         eq(applyDocs.id, data.apply_doc_id),
                         eq(applyDocs.userId, user.id),
                         eq(applyDocs.spaceId, space_id),
                    ),
               )
               .limit(1);

          if (!applyDoc) {
               throw new Error("Le document de candidature est invalide.");
          }
     }

     // ---------------------------------------------------------
     // Tailored resume ownership
     // ---------------------------------------------------------

     if (data.tailored_resume_id) {
          const [resume] = await db
               .select({ id: documents.id })
               .from(documents)
               .where(
                    and(
                         eq(documents.id, data.tailored_resume_id),
                         eq(documents.user_id, user.id),
                    ),
               )
               .limit(1);

          if (!resume) {
               throw new Error("Le CV sélectionné ne vous appartient pas.");
          }
     }

     try {
          const [result] = await db
               .insert(applications)
               .values({
                    userId: user.id,
                    spaceId: space_id,
                    applyDocId: data.apply_doc_id,
                    company: data.company,
                    position: data.position,
                    status: data.status ?? "draft",
                    tailoredResumeId: data.tailored_resume_id || undefined,
               })
               .returning();

          return { data: result.id };
     } catch (error) {
          console.error("Error creating application:", error);

          throw new Error("Failed to create application");
     }
}

export async function deleteApplicationById(id:string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     // ---------------------------------------------------------
     // ownership
     // ---------------------------------------------------------

     const [app] = await db
     .select({id: applications.id})
     .from(applications)
     .where(
          and(
               eq(applications.id, id),
               eq(applications.userId, user.id)
          )
     );

     if (!app.id) {
          throw new Error("Ressource introuvable!") 
     }

     try {
          await db
          .delete(applications)
          .where(
               and(
                    eq(applications.id, app.id),
                    eq(applications.userId, user.id)
               )
          )

          return { success: true };
     } catch (error) {
          console.error("Error creating application:", error);

          throw new Error("Failed to create application");
     }
}
