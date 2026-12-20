"use server"

import { db } from '@/db'
import { educations, spaces } from '@/db/schema'
import { eq, asc, desc, and } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { requireKronoUserRole } from './auths/auth'

export interface EducationData {
     is_certification: boolean,
     school: string,
     degree: string,
     college: string,
     location: string,
     obtaining_year:Date,
     is_current: boolean,
}

export async function getEducationsById(ids?:string[]) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     try {
          if (!ids) {
               const eds = await db
               .select()
               .from(educations)
               .where(
                    eq(educations.user_id, user.id)
               )
               .orderBy(desc(educations.updated_at)) 

               return {data: eds}

          } else {
               const reps = [];
               for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];
                    const edu = await db
                    .select()
                    .from(educations)
                    .where(
                    and(
                         eq(educations.user_id, user.id),
                         eq(educations.id, id)
                    )
                    ).limit(1);
                    if (edu[0] && edu[0].user_id === user.id) reps.push(edu[0]);
               }
               return {data: reps}
          }
     } catch (err) {
          console.error("Erreur de récupération des formations pour l'utilisateur:", err);
          throw new Error("Échec de la récupération des formations");
          // throw new Error("Failed to fetch educations");          
     }
}

export async function createEducationById(
     education_data: EducationData
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     try {
          const newEducation = await db.insert(educations)
          .values({
               user_id: user.id,
               school: education_data.school || "",
               degree: education_data.degree || undefined,
               college: education_data.college || undefined,
               location: education_data.location || undefined,
               obtaining_year: education_data.obtaining_year || undefined,
               is_certification: education_data.is_certification || false,
               is_current: education_data.is_current || false,
          })
          .returning();

          return {data: newEducation[0].id}

     } catch (error) {
          console.error("Error creating education:", error);
          throw new Error("Failed to create education");
          // throw new Error("Failed to create education");
     }
}

export async function updateEducationById(
     education_id: string,
     education_data: Partial<EducationData>
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [educ] = await db
          .select()
          .from(educations)
          .where(
               and(
                    eq(educations.id, education_id),
                    eq(educations.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!educ.id) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }
     
     try {
          const updatedEducation = await db.update(educations)
          .set({
               is_certification: education_data.is_certification || educ.is_certification,
               school: education_data.school || educ.school,
               degree: education_data.degree || educ.degree,
               college: education_data.college || educ.college,
               location: education_data.location || educ.location,
               obtaining_year: education_data.obtaining_year || educ.obtaining_year,
               is_current: education_data.is_current || educ.is_current,
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(educations.id, educ.id),
                    eq(educations.user_id, user.id)
               )
          )
          .returning();
          return {data: updatedEducation[0].id};
     } catch (error) {
          console.error("Error updating education:", error);
          throw new Error("Failed to update education");
     }
}

export async function deleteEducationById(
     education_id: string,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     const [educ] = await db
     .select({id: educations.id})
     .from(educations)
     .where(
          and(
               eq(educations.id, education_id),
               eq(educations.user_id, user.id)
          )
     )
     .limit(1); 
     
     if (!educ.id) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }
     
     try {
          await db.delete(educations)
          .where(
               and(
                    eq(educations.id, educ.id),
                    eq(educations.user_id, user.id)
               )
          );
          return {success: true};

     } catch (error) {
          console.error("Error deleting education:", error);
          throw new Error("Failed to delete education");
     }
}