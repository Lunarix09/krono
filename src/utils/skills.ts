"use server"

import { db } from '@/db'
import { skills } from '@/db/schema'
import { eq, asc, desc, and } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { requireKronoUserRole } from './auths/auth'

export async function getSkillsById(skillsId?:string[]) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
       
     if (error || !user || !session) {
          throw new Error(error);
     }

     try{
          if (!skillsId) {
               const sks = await db
               .select()
               .from(skills)
               .where(
                    eq(skills.user_id, user.id)
               )
               .orderBy(desc(skills.created_at));

               if (sks && Array.isArray(sks) && sks.length > 0) return {data: sks};
               else return {data: []};

          } else {
               const repSkills = [];
               for (let i = 0; i < skillsId.length; i++) {
                    const skillId = skillsId[i];
                    const skill = await db
                    .select()
                    .from(skills)
                    .where(
                         and(
                              eq(skills.user_id, user.id),
                              eq(skills.id, skillId)
                         )
                    ).limit(1);
                    if (skill[0] && skill[0].user_id === user.id) repSkills.push(skill[0]);
               }
               return {data: repSkills}
          }
     } catch (error) {
          console.error("Error fetching skills:", error);
          throw new Error("Failed to fetch skills");
     }
}

export async function createSkillById(
     skill_type: string,
     skill_name: string,
     skill_level: string,
     skill_features?: string,
     skill_category?: string
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     try {
          const newSkill = await db.insert(skills)
          .values({
               user_id: user.id,
               type: skill_type || "hard",
               name: skill_name || "Nouvelle compétence",
               level: skill_level || undefined,
               features: skill_features || undefined,
               category: skill_category || undefined,
          })
          .returning();

          return {data: newSkill[0].id};

     } catch (error) {
          console.error("Error creating skill:", error);
          // throw new Error("Failed to create skill");
          throw new Error("Failed to create skill");
     }
}

export async function updateSkillById(
     skillId: string,
     skill_type: string,
     skill_name: string,
     skill_level?: string,
     skill_features?: string,
     skill_category?: string,
) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }

     const [sk] = await db
     .select()
     .from(skills)
     .where(
          and(
               eq(skills.id, skillId),
               eq(skills.user_id, user.id)
          )
     )
     .limit(1); 
          
     if (!sk.id) {
          throw new Error("Accès refusé!\n Cet skill ne vous appartient pas.");
     }

     try {
          const updatedSkill = await db.update(skills)
          .set({
               type: skill_type || sk.type || "hard",
               name: skill_name || sk.name || "Nouvelle compétence",
               level: skill_level || sk.level,
               features: skill_features || sk.features,
               category: skill_category || sk.category,
               updated_at: new Date(),
          })
          .where(
               and(
                    eq(skills.user_id, user.id),
                    eq(skills.id, skillId),
               )
          )
          .returning();

          return {data: updatedSkill[0].id};

     } catch (error) {
          console.error("Error updating skill:", error);
          // throw new Error("Failed to update skill");
          throw new Error("Failed to update skill");
     }
}

export async function deleteSkillById(skillId: string) {
     const { user, session, metadata, error, status } = await requireKronoUserRole();
  
     if (error || !user || !session) {
          throw new Error(error);
     }
     
     const [sk] = await db
     .select({id: skills.id})
     .from(skills)
     .where(
     and(
          eq(skills.id, skillId),
          eq(skills.user_id, user.id)
     )
     )
     .limit(1); 
          
     if (!sk.id) {
          throw new Error("Accès refusé!\n Cet skill ne vous appartient pas.");
     }

     try {
          await db.delete(skills)
          .where(
               and(
                    eq(skills.id, skillId),
                    eq(skills.user_id, user.id)
               )
          );
          return { success: true };
     } catch (error) {
          console.error("Error deleting skill:", error);
          throw new Error("Failed to delete skill");
     }    
}