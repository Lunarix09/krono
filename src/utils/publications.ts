"use server";

import { db } from "@/db";
import { publications } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";

export interface PublicationData {
     title: string;
     authors?: string;
     publisher?: string;
     publicationType?: string;
     publicationDate?: Date | null;
     doi?: string;
     url?: string;
     description?: string;
}

// GET PUBLICATIONS
export async function getPublicationsById(ids?: string[]) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          if (!ids) {
               const resp = await db
               .select()
               .from(publications)
               .where(eq(publications.userId, user.id))
               .orderBy(desc(publications.createdAt));

               return { data: resp };
          } else {
               const reps = [];

               for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];

                    const publication = await db
                    .select()
                    .from(publications)
                    .where(and(eq(publications.userId, user.id), eq(publications.id, id)))
                    .limit(1);

                    if (publication[0]) {
                         reps.push(publication[0]);
                    }
               }

               return { data: reps };
          }
     } catch (error) {
          console.error("Error fetching publications:", error);
          throw new Error("Failed to fetch publications");
     }
}

// CREATE PUBLICATION
export async function createPublicationById(publication_data: PublicationData) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const [newPublication] = await db
          .insert(publications)
          .values({
               userId: user.id,
               title: publication_data.title || "Nouvelle publication",
               authors: publication_data.authors || undefined,
               publisher: publication_data.publisher || undefined,
               publicationType: publication_data.publicationType || undefined,
               publicationDate: publication_data.publicationDate || undefined,
               doi: publication_data.doi || undefined,
               url: publication_data.url || undefined,
               description: publication_data.description || undefined,
          })
          .returning();

     return { data: newPublication.id };
     } catch (error) {
          console.error("Error creating publication:", error);
          throw new Error("Failed to create publication");
     }
}

// UPDATE PUBLICATION
export async function updatePublicationById(
     publication_id: string,
     publication_data: PublicationData,
) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error);
     }

     const [publication] = await db
     .select()
     .from(publications)
          .where(
               and(
                    eq(publications.id, publication_id),
                    eq(publications.userId, user.id),
               ),
          )
     .limit(1);

     if (!publication) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }

     try {
          const updatedPublication = await db
          .update(publications)
          .set({
               title: publication_data.title || publication.title,
               authors: publication_data.authors ?? publication.authors,
               publisher: publication_data.publisher ?? publication.publisher,
               publicationType: publication_data.publicationType ?? publication.publicationType,
               publicationDate: publication_data.publicationDate ?? publication.publicationDate,
               doi: publication_data.doi ?? publication.doi,
               url: publication_data.url ?? publication.url,
               description: publication_data.description ?? publication.description,
               updatedAt: new Date(),
          })
          .where(
               and(
                    eq(publications.id, publication.id),
                    eq(publications.userId, user.id),
               ),
          )
          .returning();

          return { data: updatedPublication[0].id };

     } catch (error) {
          console.error("Error updating publication:", error);
          throw new Error("Failed to update publication");
     }
}

// DELETE PUBLICATION
export async function deletePublicationById(publication_id: string) {
     const { user, session, error } = await requireKronoUserRole();

     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          await db
          .delete(publications)
          .where(
               and(
                    eq(publications.id, publication_id),
                    eq(publications.userId, user.id),
               ),
          );

          return { success: true };

     } catch (error) {
          console.error("Error deleting publication:", error);
          throw new Error("Failed to delete publication");
     }
}
