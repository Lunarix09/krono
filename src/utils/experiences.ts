"use server"

import { db } from '@/db'
import { experiences, spaces } from '@/db/schema'
import { eq, asc, desc, and } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { requireKronoUserRole } from './auths/auth'

export interface ExperienceData {
     title: string,
     company: string,
     location: string,
     start_date: Date,
     end_date: Date | null,
     description: string,
     is_current: boolean
}

export async function getExperiencesById(ids?:string[]) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          if (!ids) {
               const resp = await db
               .select()
               .from(experiences)
               .where(
                    eq(experiences.user_id, user.id)
               )
               .orderBy(desc(experiences.created_at))

               if (resp && Array.isArray(resp) && resp.length > 0) return {data: resp};
               else return {data: []};
          } else {
               const reps = [];
               for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];
                    const exp = await db
                    .select()
                    .from(experiences)
                    .where(
                    and(
                    eq(experiences.user_id, user.id),
                    eq(experiences.id, id)
                    )
                    ).limit(1);
                    if (exp[0] && exp[0].user_id === user.id) reps.push(exp[0]);
               }
               return {data: reps}
          }
     } catch (error) {
          console.error('Error fetching experiences:', error);
          throw new Error('Failed to fetch experiences');
     }
}

export async function createExperienceById(
     experience_data: ExperienceData    
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const newExperience = await db.insert(experiences)     
          .values({
               user_id: user.id,
               title: experience_data.title || "Nouvelle expérience",
               company: experience_data.company || undefined,
               location: experience_data.location || undefined,
               start_date: experience_data.start_date || undefined,
               end_date: experience_data.end_date || undefined,
               description: experience_data.description || undefined,
               is_current: experience_data.is_current || undefined
          })
          .returning();
          return {data: newExperience[0].id};

     } catch (error) {
          console.error('Error creating experience:', error);
          throw new Error('Failed to create experience');
     }
}

export async function updateExperienceById(
     experience_id: string,    
     experience_data: ExperienceData    
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [exp] = await db
          .select()
          .from(experiences)
          .where(
               and(
                    eq(experiences.id, experience_id),
                    eq(experiences.user_id, user.id)
               )
          )
          .limit(1); 
     
     if (!exp.id) {
          throw new Error("Accès refusé!\n Cette ressource ne vous appartient pas.");
     }

     try {
          const updatedExperience = await db.update(experiences)
          .set({
               title: experience_data.title || exp.title,
               company: experience_data.company || exp.company,
               location: experience_data.location || exp.company,
               start_date: experience_data.start_date || exp.start_date,
               end_date: experience_data.end_date || exp.end_date || null,
               description: experience_data.description || exp.description,
               is_current: experience_data.is_current || exp.is_current,
               updated_at: new Date()
          })
          .where(
               and(
                    eq(experiences.id, exp.id),
                    eq(experiences.user_id, user.id)
               )
          )
          .returning();
          return {data: updatedExperience[0].id};
     } catch (error) {
          console.error('Error updating experience:', error);
          throw new Error('Failed to update experience');
     }
}

export async function deleteExperienceById(
     experience_id: string,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          await db.delete(experiences)
          .where(
               and(
                    eq(experiences.id, experience_id),
                    eq(experiences.user_id, user.id)
               )
          );
          return {success: true};
     } catch (error) {
          console.error('Error deleting experience:', error);
          throw new Error('Failed to delete experience');
     }
}


