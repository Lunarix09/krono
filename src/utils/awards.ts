"use server"

import { db } from "@/db";
import { awards } from "@/db/schema";
import { eq, asc, desc, and } from "drizzle-orm";
import { requireKronoUserRole } from "./auths/auth";
import { NextResponse } from "next/server";

export interface AwardData {
  title: string;
  issuer: string;
  obtaining_date: Date;
  description: string;
  url: string;
}

// Récupère tous les awards d'un utilisateur, triés par date décroissante
export async function getAwardsById(ids?:string[]) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
     
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          if (!ids) {
               const awardsList = await db
               .select()
               .from(awards)
               .where(eq(awards.user_id, user.id))
               .orderBy(desc(awards.obtaining_date));
               
               return { data: awardsList }
               
          } else {

               const reps = [];
               for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];
                    const [aw] = await db
                    .select()
                    .from(awards)
                    .where(
                         and(
                              eq(awards.user_id, user.id),
                              eq(awards.id, id)
                         )
                    ).limit(1);

                    if (aw) reps.push(aw);
               }

               return { data: reps }
          } 
     } catch (error) {
          console.error('Error fetching awards:', error);
          throw new Error("Failed to fetch awards");
     }
}

// Crée un nouvel award
export async function createAwardById(
  data: Partial<AwardData>
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
     
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const result = await db
          .insert(awards)
          .values({ 
          user_id: user.id,
          title: data.title || "",
          issuer: data.issuer || undefined,
          obtaining_date: data.obtaining_date || undefined,
          description: data.description || undefined,
          url: data.url || undefined,
          })
          .returning();

          return { data: result[0].id }
     } catch (error) {
          console.error("Error creating award", error);
          throw new Error("Failed to create award");
     }
  
}

// Met à jour un award existant
export async function updateAwardById(
     id: string,
     data: Partial<AwardData>
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
     
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [aw] = await db
     .select()
     .from(awards)
     .where(
          and(
               eq(awards.user_id, user.id),
               eq(awards.id, id)
          )
     )
     .limit(1); 
     
     if (!aw.id) {
          throw new Error("Accès refusé!\n Cet award ne vous appartient pas.");
     }
     
     try {
          const result = await db
          .update(awards)
          .set({
               title: data.title || "Titre",
               issuer: data.issuer || aw.issuer,
               obtaining_date: data.obtaining_date || aw.obtaining_date,
               description: data.description || aw.description,
               url: data.url || aw.url,
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(awards.id, id),
                    eq(awards.user_id, user.id)
               )
          )
          .returning();

          return { data: result[0].id }

     } catch (error) {
          console.error("Error updating award", error);
          throw new Error("Failed to update award");
     }  
}

// Supprime un award
export async function deleteAwardById(id: string) {
  const { user, session, metadata, error, status } = await requireKronoUserRole();
    
  if (error || !user || !session) {
    throw new Error(error);
  }

  const [aw] = await db
    .select({id: awards.id})
    .from(awards)
    .where(
      and(
        eq(awards.user_id, user.id),
        eq(awards.id, id)
      )
    )
    .limit(1); 
    
  if (!aw.id) {
    throw new Error("Accès refusé!\n Cet award ne vous appartient pas.");
  }

  try {
    await db
      .delete(awards)
      .where(
        and(
          eq(awards.id, id),
          eq(awards.user_id, user.id)
        )
      );

    return { success: true };

  } catch (error) {
    console.error("Error deleting award", error);
    throw new Error("Failed to delete award");
  }
  
}