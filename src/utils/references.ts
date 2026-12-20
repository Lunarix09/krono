"use server"

import { db } from '@/db'
import { references, spaces } from '@/db/schema'
import { eq, asc, desc, and } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { requireKronoUserRole } from './auths/auth'

export interface ReferenceData {
     name: string,
     title: string,
     structure: string,
     contact: string,
}

export async function getReferencesById(ids?:string[]) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     try {
          if (!ids) {
               const refs = await db
               .select()
               .from(references)
               .where(
                    eq(references.user_id, user.id)
               )
               .orderBy(desc(references.updated_at)) 

               return {data: refs}

          } else {
               const reps = [];
               for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];
                    const [ref] = await db
                    .select()
                    .from(references)
                    .where(
                    and(
                         eq(references.user_id, user.id),
                         eq(references.id, id)
                    )
                    ).limit(1);
                    if (ref && ref.user_id === user.id) reps.push(ref);
               }
               return {data: reps}
          }
     } catch (err) {
          console.error("Erreur de récupération des formations pour l'utilisateur:", err);
          throw new Error("Échec de la récupération des formations");
          // throw new Error("Failed to fetch references");          
     }
}

export async function createReferenceById(
     reference_data: ReferenceData
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     try {
          const [newReference] = await db
          .insert(references)
          .values({
               user_id: user.id,
               name: reference_data.name,
               title: reference_data.title,
               structure: reference_data.structure,
               contact: reference_data.contact,
          })
          .returning();

          return {data: newReference.id}

     } catch (error) {
          console.error("Error creating education:", error);
          throw new Error("Failed to create education");
          // throw new Error("Failed to create education");
     }
}

export async function updateReferenceById(
     reference_id: string,
     reference_data: Partial<ReferenceData>
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [ref] = await db
          .select()
          .from(references)
          .where(
               and(
                    eq(references.id, reference_id),
                    eq(references.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!ref.id) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }
     
     try {
          const [updatedReference] = await db
          .update(references)
          .set({
               name: reference_data.name,
               title: reference_data.title,
               structure: reference_data.structure,
               contact: reference_data.contact,
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(references.id, ref.id),
                    eq(references.user_id, user.id)
               )
          )
          .returning();
          return {data: updatedReference.id};
          
     } catch (error) {
          console.error("Error updating education:", error);
          throw new Error("Failed to update education");
     }
}

export async function deleteReferenceById(
     reference_id: string,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     const [ref] = await db
     .select({id: references.id})
     .from(references)
     .where(
          and(
               eq(references.id, reference_id),
               eq(references.user_id, user.id)
          )
     )
     .limit(1); 
     
     if (!ref.id) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }
     
     try {
          await db
          .delete(references)
          .where(
               and(
                    eq(references.id, ref.id),
                    eq(references.user_id, user.id)
               )
          );
          return {success: true};

     } catch (error) {
          console.error("Error deleting education:", error);
          throw new Error("Failed to delete education");
     }
}